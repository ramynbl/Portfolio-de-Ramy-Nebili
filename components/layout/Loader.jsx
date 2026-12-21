'use client';

import { useEffect, useRef } from 'react';
import { LOGO_PATH, LOGO_VIEWBOX } from '@/components/ui/Logo';
import { endLoader, flyTo, insetTo, isLoaderPlaying } from '@/lib/loader';
import { preloadAbout3D } from '@/lib/aboutPreload';
import styles from './Loader.module.css';

const EASE_MOVE = 'cubic-bezier(0.65, 0, 0.35, 1)';
const MOVE_AT = 2100; // fin des points, début du rangement (ms)
const MOVE_MS = 700;

/**
 * Première arrivée sur l'accueil : sur l'aplat de marque, le R se dessine et se
 * remplit (comme la transition entre pages), son point rebondit avec deux autres,
 * puis l'aplat rétrécit jusqu'au carré derrière le portrait et le R rejoint la
 * barre de navigation. Il ne se passe pas ; pendant qu'il joue, le navigateur télécharge
 * la 3D de l'About (preloadAbout3D) pour qu'elle démarre tout de suite sur cette page.
 */
export default function Loader() {
    const root = useRef(null);
    const veil = useRef(null);
    const mark = useRef(null);
    const letter = useRef(null);
    const dot = useRef(null);
    const extra = useRef([]);

    useEffect(() => {
        if (!isLoaderPlaying()) return undefined;
        window.__loaderStarted = true;
        const animations = [];
        const run = (el, frames, options) => {
            const animation = el.animate(frames, { fill: 'both', ...options });
            animations.push(animation);
            return animation;
        };
        let timer = 0;

        // Le loader occupe l'écran : le moment de précharger la 3D de l'About, au repos.
        const preload = 'requestIdleCallback' in window
            ? window.requestIdleCallback(preloadAbout3D, { timeout: 1000 })
            : setTimeout(preloadAbout3D, 300);

        const finish = () => {
            if (!isLoaderPlaying()) return;
            clearTimeout(timer);
            endLoader();
        };

        // 1. Le R se dessine puis se remplit.
        run(letter.current, [
            { strokeDashoffset: 1, fillOpacity: 0 },
            { strokeDashoffset: 0, fillOpacity: 0, offset: 0.7 },
            { strokeDashoffset: 0, fillOpacity: 1 },
        ], { duration: 900, easing: 'ease-out' });

        // 2. Son point tombe et rebondit.
        run(dot.current, [
            { transform: 'translateY(-420px)', opacity: 0 },
            { transform: 'translateY(0)', opacity: 1, offset: 0.55 },
            { transform: 'translateY(-110px)', offset: 0.78 },
            { transform: 'translateY(0)', opacity: 1 },
        ], { duration: 500, delay: 650, easing: 'ease-in-out' });

        // 3. Deux points rebondissent, puis rentrent dans le premier.
        extra.current.forEach((el, i) => {
            const back = -270 * (i + 1);
            run(el, [
                { transform: 'translate(0, 0) scale(0)', opacity: 0 },
                { transform: 'translate(0, 0) scale(1)', opacity: 1, offset: 0.2 },
                { transform: 'translate(0, -170px) scale(1)', opacity: 1, offset: 0.4 },
                { transform: 'translate(0, 0) scale(1)', opacity: 1, offset: 0.65 },
                { transform: `translate(${back}px, 0) scale(0.6)`, opacity: 0 },
            ], { duration: 850, delay: 1050 + i * 120, easing: 'ease-in-out' });
        });

        // 4. L'aplat se range derrière le portrait, le R file dans la barre.
        const move = () => {
            if (!isLoaderPlaying()) return; // déjà passé
            const panel = document.querySelector('[data-loader-panel]');
            const logo = document.querySelector('[data-loader-logo] svg');
            if (!panel || !logo || window.scrollY > 10) {
                finish();
                return;
            }
            const to = panel.getBoundingClientRect();
            const target = logo.getBoundingClientRect();
            const from = mark.current.getBoundingClientRect();
            const { clientWidth: w, clientHeight: h } = root.current;

            run(veil.current, [{ clipPath: 'inset(0px 0px 0px 0px)' }, { clipPath: insetTo(to, w, h) }],
                { duration: MOVE_MS, easing: EASE_MOVE });
            const brand = getComputedStyle(document.documentElement).getPropertyValue('--brand').trim();
            const flight = run(mark.current, [
                { transform: 'translate(0, 0) scale(1)', color: getComputedStyle(mark.current).color },
                { transform: flyTo(from, target), color: brand },
            ], { duration: MOVE_MS, easing: EASE_MOVE });
            flight.finished.then(finish, () => {});
        };
        // Rechargement au milieu de la page : on ne joue rien.
        if (window.scrollY > 10) finish();
        else timer = setTimeout(move, MOVE_AT);

        // Un redimensionnement fausserait l'arrivée : on termine tout de suite.
        window.addEventListener('resize', finish);
        return () => {
            clearTimeout(timer);
            if ('cancelIdleCallback' in window) window.cancelIdleCallback(preload);
            else clearTimeout(preload);
            animations.forEach((animation) => animation.cancel());
            window.removeEventListener('resize', finish);
        };
    }, []);

    return (
        <div ref={root} className={styles.loader} aria-hidden="true">
            <div ref={veil} className={styles.veil} />
            <svg ref={mark} className={styles.mark} viewBox={LOGO_VIEWBOX} focusable="false">
                <path ref={letter} d={LOGO_PATH} pathLength={1} className={styles.letter} />
                <circle ref={dot} cx="1090.017" cy="964.767" r="91.914" className={styles.dot} />
                {[0, 1].map((i) => (
                    <circle
                        key={i}
                        ref={(el) => { extra.current[i] = el; }}
                        cx={1090.017 + 270 * (i + 1)}
                        cy="964.767"
                        r="91.914"
                        className={styles.dot}
                    />
                ))}
            </svg>
        </div>
    );
}
