'use client';

import { useEffect, useRef } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { LOGO_PATH, LOGO_VIEWBOX } from '@/components/ui/Logo';
import { endLoader, flyTo, insetTo } from '@/lib/loader';
import styles from './PageTransition.module.css';

const EASE_IN = 'cubic-bezier(0.65, 0, 0.35, 1)';
const EASE_OUT = 'cubic-bezier(0.16, 1, 0.3, 1)';
const EASE_MOVE = EASE_IN; // même courbe que le rangement du loader
const COVER_MS = 550;
const REVEAL_MS = 650;
const FLIGHT_MS = 700;
const MIN_HOLD_MS = 700; // le temps que le R se dessine puis se remplisse
const MAX_WAIT_MS = 2500; // filet de sécurité si la page tarde

/**
 * Transition entre les pages : un rideau ocre monte, le R se dessine au
 * centre, puis le rideau repart vers le haut pendant que le R glisse jusqu'au
 * logo de la barre. Vers l'accueil, l'aplat se range derrière le portrait,
 * comme à la fin du loader. Sans logo visible à l'arrivée (ancre en milieu de
 * page), le rideau emporte le R avec lui.
 *
 * Intercepte les clics sur les liens internes (même origine, autre page).
 * Sans effet pour les liens externes, les ancres de la page courante, les
 * clics avec modificateur, les retours arrière du navigateur et quand le
 * visiteur demande moins de mouvement : la navigation reste alors directe.
 *
 * Liens marqués `data-morph` (cartes projet) : pas de rideau. Le visuel de
 * la carte (`data-morph-source`) grandit jusqu'au visuel plein écran de la
 * page détail, avec l'API View Transitions du navigateur. Sans elle, le
 * rideau prend le relais.
 */
export default function PageTransition() {
    const router = useRouter();
    const pathname = usePathname();
    const curtainRef = useRef(null);
    const pathRef = useRef(null);
    const markRef = useRef(null);
    const ghostRef = useRef(null); // le même R en ocre, sous le rideau : visible là où il est parti
    const busy = useRef(false);
    const arrived = useRef(null); // résout l'attente quand la nouvelle page est là

    // Nouvelle page affichée : on libère l'attente.
    useEffect(() => {
        arrived.current?.();
    }, [pathname]);

    useEffect(() => {
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

        const play = async (href, samePath) => {
            const curtain = curtainRef.current;
            const path = pathRef.current;
            if (!curtain || !path) {
                router.push(href);
                return;
            }
            busy.current = true;
            curtain.dataset.active = '1';

            const cover = curtain.animate(
                [{ transform: 'translateY(100%)' }, { transform: 'translateY(0%)' }],
                { duration: COVER_MS, easing: EASE_IN, fill: 'forwards' }
            );
            const draw = path.animate(
                [
                    { strokeDashoffset: 1, fillOpacity: 0 },
                    { strokeDashoffset: 0, fillOpacity: 0, offset: 0.7 },
                    { strokeDashoffset: 0, fillOpacity: 1 },
                ],
                { duration: COVER_MS + MIN_HOLD_MS, delay: 120, easing: 'ease-out', fill: 'forwards' }
            );
            await cover.finished;

            const landed = new Promise((resolve) => {
                arrived.current = resolve;
                // Même chemin (seule la recherche change) : pas de changement de pathname.
                setTimeout(resolve, samePath ? 300 : MAX_WAIT_MS);
            });
            // Sous le rideau : le logo de la barre (et le hero, vers l'accueil) attendent le R.
            document.documentElement.dataset.loader = 'transit';
            const toHome = new URL(href, window.location.href).pathname === '/';
            router.push(href);
            await Promise.all([landed, new Promise((r) => setTimeout(r, MIN_HOLD_MS))]);
            arrived.current = null;

            // Laisse la nouvelle page se mettre en place (mise en page, retour en haut).
            await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
            const leaving = reveal(curtain, toHome);
            await Promise.all(leaving.map((animation) => animation.finished));

            delete curtain.dataset.active;
            delete ghostRef.current.dataset.active;
            [cover, draw, ...leaving].forEach((animation) => animation.cancel());
            if (document.documentElement.dataset.loader === 'transit') endLoader();
            busy.current = false;
        };

        // Découvre la nouvelle page et renvoie les animations à attendre.
        const reveal = (curtain, toHome) => {
            const logo = document.querySelector('[data-loader-logo] svg');
            const target = logo?.getBoundingClientRect();
            if (!target?.width || window.scrollY > 10) {
                if (document.documentElement.dataset.loader === 'transit') endLoader();
                return [
                    curtain.animate(
                        [{ transform: 'translateY(0%)' }, { transform: 'translateY(-100%)' }],
                        { duration: REVEAL_MS, easing: EASE_OUT, fill: 'forwards' }
                    ),
                ];
            }

            const options = { duration: FLIGHT_MS, easing: EASE_MOVE, fill: 'forwards' };
            const panel = toHome && document.querySelector('[data-loader-panel]');
            const to = panel
                ? insetTo(panel.getBoundingClientRect(), curtain.clientWidth, curtain.clientHeight)
                : 'inset(0px 0px 100% 0px)';
            const from = markRef.current.getBoundingClientRect();
            const flight = [{ transform: 'translate(0, 0) scale(1)' }, { transform: flyTo(from, target) }];
            ghostRef.current.dataset.active = '1';
            return [
                curtain.animate([{ clipPath: 'inset(0px 0px 0px 0px)' }, { clipPath: to }], options),
                markRef.current.animate(flight, options),
                ghostRef.current.firstElementChild.animate(flight, options),
            ];
        };

        const morph = (link, href) => {
            busy.current = true;
            // Un seul élément peut porter le nom : on le retire du visuel
            // plein écran de la page courante (lien « Projet suivant »).
            document.querySelectorAll('[data-morph-hero]').forEach((el) => {
                el.style.viewTransitionName = 'none';
            });
            const source = link.querySelector('[data-morph-source]');
            if (source) source.style.viewTransitionName = 'project-visual';

            const vt = document.startViewTransition(
                () =>
                    new Promise((resolve) => {
                        arrived.current = resolve;
                        setTimeout(resolve, MAX_WAIT_MS);
                        router.push(href);
                    })
            );
            vt.finished.finally(() => {
                arrived.current = null;
                if (source) source.style.viewTransitionName = '';
                busy.current = false;
            });
        };

        const onClick = (e) => {
            if (e.defaultPrevented || e.button !== 0) return;
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
            const link = e.target.closest?.('a[href]');
            if (!link || link.target === '_blank' || link.hasAttribute('download')) return;
            if (link.dataset.noTransition !== undefined) return;

            const url = new URL(link.href, window.location.href);
            if (url.origin !== window.location.origin) return;
            const here = window.location;
            const samePath = url.pathname === here.pathname;
            // Ancre ou même page : rien à jouer, le navigateur défile.
            if (samePath && url.search === here.search) return;
            if (reduce.matches || busy.current) return;

            e.preventDefault();
            if (link.dataset.morph !== undefined && !samePath && typeof document.startViewTransition === 'function') {
                morph(link, url.pathname + url.search + url.hash);
                return;
            }
            play(url.pathname + url.search + url.hash, samePath);
        };

        // Capture : passe avant le gestionnaire de next/link.
        document.addEventListener('click', onClick, true);
        return () => document.removeEventListener('click', onClick, true);
    }, [router]);

    return (
        <>
            <div ref={ghostRef} className={styles.ghost} aria-hidden="true">
                <svg className={styles.mark} viewBox={LOGO_VIEWBOX} focusable="false">
                    <path d={LOGO_PATH} className={styles.dot} />
                    <circle cx="1090.017" cy="964.767" r="91.914" className={styles.dot} />
                </svg>
            </div>
            <div ref={curtainRef} className={styles.curtain} aria-hidden="true">
                <svg ref={markRef} className={styles.mark} viewBox={LOGO_VIEWBOX} focusable="false">
                    <path ref={pathRef} d={LOGO_PATH} pathLength={1} className={styles.letter} />
                    <circle cx="1090.017" cy="964.767" r="91.914" className={styles.dot} />
                </svg>
            </div>
        </>
    );
}
