'use client';

import { useEffect, useRef, useState } from 'react';
import { hasFastWebGL } from '@/lib/webgl';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import styles from './ProjectsShowcase.module.css';

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** Visuel plein écran d'un projet : `showcase` s'il existe, sinon la couverture. */
const visualOf = (project) => project.showcase || project.cover;

// Images de vitrine (2560 px) : versions 1280 et 1920 à côté du fichier (même nom, suffixe -largeur).
// L'image couvre l'écran en 16:9, d'où une largeur affichée de max(100vw, 178vh).
const SHOWCASE_SIZES = 'max(100vw, 178vh)';
const srcSetOf = (project, src) =>
    project.showcase && /\.webp$/.test(src)
        ? `${src.replace(/\.webp$/, '-1280.webp')} 1280w, ${src.replace(/\.webp$/, '-1920.webp')} 1920w, ${src} 2560w`
        : undefined;

/**
 * Vitrine des projets en plein écran. La section se fige : un cran de molette,
 * de trackpad, un swipe ou une flèche du clavier passe au projet suivant
 * (Observer de GSAP), avec une transition pixelisée et une traînée qui déforme
 * l'image au survol (WebGL, ogl). Le texte reste du vrai HTML.
 * Sans WebGL ou en mouvement réduit : fondu simple entre les visuels.
 */
export default function ProjectsShowcase({ projects }) {
    const sectionRef = useRef(null);
    const stageRef = useRef(null);
    const mediaRefs = useRef([]);
    const rendererRef = useRef(null);
    const [active, setActive] = useState(0);
    const activeRef = useRef(0);
    const [webgl, setWebgl] = useState(false);
    const count = projects.length;

    // Rendu WebGL, chargé à la demande pour ne pas alourdir la page. Sans vraie carte
    // graphique, ou si le rendu reste trop lent, on garde le fondu simple entre les visuels.
    // Hors écran, le rendu s'arrête.
    useEffect(() => {
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (reduce || !hasFastWebGL()) return undefined;
        let cancelled = false;
        let observer = null;
        const stop = () => {
            observer?.disconnect();
            observer = null;
            rendererRef.current?.destroy();
            rendererRef.current = null;
        };
        import('../webgl/ShowcaseRenderer').then(({ default: ShowcaseRenderer }) => {
            if (cancelled || !stageRef.current) return;
            try {
                const fine = window.matchMedia('(pointer: fine)').matches;
                const renderer = new ShowcaseRenderer(stageRef.current, mediaRefs.current, {
                    trail: fine,
                    pointerTarget: sectionRef.current || stageRef.current,
                    onSlow: () => {
                        stop();
                        setWebgl(false);
                    },
                });
                rendererRef.current = renderer;
                renderer.goTo(activeRef.current);
                observer = new IntersectionObserver(([entry]) => {
                    if (entry.isIntersecting) renderer.resume();
                    else renderer.pause();
                });
                observer.observe(stageRef.current);
                setWebgl(true);
            } catch {
                setWebgl(false);
            }
        });
        return () => {
            cancelled = true;
            stop();
        };
    }, []);

    // Seules les vidéos du projet affiché (et du suivant) tournent.
    useEffect(() => {
        mediaRefs.current.forEach((el, i) => {
            if (el?.tagName !== 'VIDEO') return;
            if (i === active || i === active + 1) el.play().catch(() => {});
            else el.pause();
        });
        rendererRef.current?.goTo(active);
    }, [active]);

    // Épinglage court : la section se fige, puis chaque geste (molette, trackpad,
    // swipe, clavier) change de projet. La page ne défile jamais toute seule.
    // On sort en descendant après le dernier projet, ou en remontant avant le premier.
    useGSAP(
        () => {
            if (count < 2) return undefined;
            const MIN_GAP = 1000; // délai entre deux changements : la transition (950 ms) se termine toujours
            const QUIET = 200; // silence qui sépare deux gestes (inertie du trackpad)
            const THRESHOLD = 12; // mouvement minimal d'un geste avant de changer de projet
            const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

            let locked = false;
            let lockY = 0; // position tenue pendant le verrouillage
            let lastStep = 0; // instant du dernier changement
            let lastEvent = 0; // instant du dernier événement de molette
            let gesture = 0; // numéro du geste en cours
            let gestureDir = 0; // sens du geste en cours
            let gestureSum = 0; // mouvement cumulé du geste en cours
            let usedGesture = -1; // geste qui a déjà changé de projet
            let st = null;

            const newGesture = (dir) => {
                gesture += 1;
                gestureDir = dir;
                gestureSum = 0;
            };

            /** Un geste = un projet, au plus. Un geste arrivé trop tôt passe dès que le délai le permet. */
            const step = (dir) => {
                const now = performance.now();
                if (dir !== gestureDir) newGesture(dir);
                if (usedGesture === gesture || now - lastStep < MIN_GAP) return;
                usedGesture = gesture;
                lastStep = now;
                const next = activeRef.current + dir;
                if (next < 0 || next >= count) {
                    release(dir);
                    return;
                }
                activeRef.current = next;
                setActive(next);
            };

            /*
             * Molette et trackpad : sur cette page, c'est ce code qui fait défiler, jamais Chrome.
             * Si Chrome défilait une partie des gestes et que la vitrine bloquait l'autre, il
             * ignorerait la suite d'un geste dont le début a été bloqué, jusqu'à ce que la souris
             * bouge. En prenant chaque événement, ce cas ne peut plus se produire.
             */
            let target = window.scrollY;
            let current = target;
            let raf = 0;
            let lastFrame = 0;
            let written = -1; // dernière position écrite par ce code

            const stopScroll = () => {
                cancelAnimationFrame(raf);
                raf = 0;
                lastFrame = 0;
                written = -1;
            };
            const tick = (t) => {
                // La page a bougé par un autre moyen (ancre, clavier, barre, épinglage) : on la suit.
                if (written >= 0 && Math.abs(window.scrollY - written) > 1) {
                    stopScroll();
                    return;
                }
                const dt = lastFrame ? Math.min(64, t - lastFrame) : 16;
                lastFrame = t;
                current = reduce ? target : current + (target - current) * (1 - Math.exp(-dt / 70));
                if (Math.abs(target - current) < 0.5) current = target;
                written = Math.round(current);
                window.scrollTo(0, written);
                if (current === target) stopScroll();
                else raf = requestAnimationFrame(tick);
            };

            // Une zone qui défile elle-même (menu, liste) garde son scroll natif.
            const ownScroller = (el, dy) => {
                for (let node = el; node && node !== document.body; node = node.parentElement) {
                    const { overflowY } = getComputedStyle(node);
                    if ((overflowY === 'auto' || overflowY === 'scroll') && node.scrollHeight > node.clientHeight) {
                        const atEnd = dy > 0 ? node.scrollTop + node.clientHeight >= node.scrollHeight - 1 : node.scrollTop <= 0;
                        if (!atEnd) return true;
                    }
                }
                return false;
            };

            /*
             * Découpe le flux de molette en coups. Un trackpad envoie un flux continu (~120 par
             * seconde) où l'inertie d'un coup se fond dans le suivant, sans silence : un nouveau
             * coup se reconnaît quand l'amplitude repart nettement à la hausse après avoir décru.
             * On mesure l'amplitude de chaque événement (lissée), pas une vitesse par fenêtre de
             * temps : des événements livrés en paquets irréguliers ne créent pas de faux coups.
             */
            let gestureStart = 0;
            const lastMags = []; // amplitudes des 3 derniers événements
            let peak = 0; // amplitude max du coup en cours
            let trough = 0; // amplitude min depuis ce pic
            const lockedWheel = (dy) => {
                const now = performance.now();
                const dir = dy > 0 ? 1 : -1;
                const silence = now - lastEvent > QUIET;
                lastEvent = now;
                const mag = Math.abs(dy);
                if (silence) lastMags.length = 0;
                lastMags.push(mag);
                if (lastMags.length > 3) lastMags.shift();
                // Médiane des 3 derniers : un pic isolé (fréquent en début de geste) ne compte pas.
                const level = [...lastMags].sort((x, y) => x - y)[Math.floor(lastMags.length / 2)];

                const decayed = trough < peak * 0.4; // le coup en cours est bien retombé (une hésitation reste au-dessus)
                const rebound = now - gestureStart > 120 && decayed && level > trough * 2 && level - trough > 6;
                if (silence || dir !== gestureDir || rebound) {
                    newGesture(dir);
                    gestureStart = now;
                    peak = trough = level;
                } else if (level > peak) {
                    // En pleine montée, le creux suit ; après une retombée, il reste pour juger la remontée.
                    peak = level;
                    if (!decayed) trough = level;
                } else {
                    trough = Math.min(trough, level);
                }
                gestureSum += mag;
                if (gestureSum >= THRESHOLD) step(dir);
            };

            const onWheel = (e) => {
                if (e.defaultPrevented || e.ctrlKey) return; // zoom au pincement
                if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
                if (ownScroller(e.target, e.deltaY)) return;
                e.preventDefault();
                const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1;
                const dy = e.deltaY * unit;
                if (locked) {
                    lockedWheel(dy);
                    return;
                }
                if (!raf) current = target = window.scrollY;
                const max = document.documentElement.scrollHeight - window.innerHeight;
                target = Math.max(0, Math.min(max, target + dy));
                if (!raf) raf = requestAnimationFrame(tick);
            };
            window.addEventListener('wheel', onWheel, { passive: false });

            // Tactile : swipe dans la section figée (le scroll tactile reste natif ailleurs).
            const touch = ScrollTrigger.observe({
                type: 'touch',
                tolerance: 10,
                preventDefault: true,
                allowClicks: true,
                onPress: () => newGesture(0),
                onUp: () => step(1),
                onDown: () => step(-1),
            });
            touch.disable();

            const onKey = (e) => {
                if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
                const tag = e.target?.tagName;
                if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
                const forward = ['ArrowDown', 'PageDown', ' '].includes(e.key) && !e.shiftKey;
                const back = ['ArrowUp', 'PageUp'].includes(e.key) || (e.key === ' ' && e.shiftKey);
                if (!forward && !back) return;
                e.preventDefault();
                newGesture(forward ? 1 : -1);
                step(forward ? 1 : -1);
            };

            // Tient la position pendant le verrouillage ; un grand saut (ancre du menu) libère la section.
            const hold = () => {
                const drift = window.scrollY - lockY;
                if (!drift) return;
                if (Math.abs(drift) > window.innerHeight * 0.5) unlock();
                else window.scrollTo(0, lockY);
            };

            const lock = (at, dir, trigger) => {
                // Au retour sur la page, onEnter part pendant create(), avant que `st` soit assigné.
                if (locked) return;
                if (trigger) st = trigger;
                if (!st || !sectionRef.current) return;
                locked = true;
                stopScroll();
                lockY = Math.round(at);
                st.scroll(lockY);
                // Le geste qui a amené ici (et son inertie) ne change pas de projet.
                lastEvent = performance.now();
                lastStep = 0;
                newGesture(dir);
                usedGesture = gesture;
                gestureStart = lastEvent;
                peak = trough = 0;
                lastMags.length = 0;
                touch.enable();
                // Le navigateur ne laisse pas toujours bloquer le scroll tactile : on le coupe à la source.
                sectionRef.current.style.touchAction = 'none';
                window.addEventListener('keydown', onKey);
                window.addEventListener('scroll', hold, { passive: true });
            };
            const unlock = () => {
                locked = false;
                touch.disable();
                if (sectionRef.current) sectionRef.current.style.touchAction = '';
                window.removeEventListener('keydown', onKey);
                window.removeEventListener('scroll', hold);
            };
            // Rend la main, juste après la section (ou juste avant) : la suite du geste fait défiler.
            const release = (dir) => {
                unlock();
                if (!st) return;
                st.scroll(dir > 0 ? st.end + 1 : st.start - 1);
                current = target = window.scrollY;
            };

            st = ScrollTrigger.create({
                trigger: sectionRef.current,
                start: 'top top',
                // Assez de marge pour absorber l'inertie sans sortir par erreur.
                end: () => `+=${window.innerHeight}`,
                pin: true,
                anticipatePin: 1,
                invalidateOnRefresh: true,
                // Calculé après l'épinglage de l'À propos, placé au-dessus.
                refreshPriority: -1,
                // À l'intérieur : pile sur le bord, ScrollTrigger compterait une sortie.
                // Un lien du menu qui saute par-dessus la section (arrivée loin derrière) ne la verrouille pas.
                onEnter: (self) => {
                    if (window.scrollY < self.end + window.innerHeight * 0.5) lock(self.start + 2, 1, self);
                },
                onEnterBack: (self) => {
                    if (window.scrollY > self.start - window.innerHeight * 0.5) lock(self.end - 2, -1, self);
                },
                // Ancre du menu, barre de défilement : on libère sans résister.
                onLeave: unlock,
                onLeaveBack: unlock,
            });
            ScrollTrigger.sort();
            ScrollTrigger.refresh();

            return () => {
                unlock();
                stopScroll();
                window.removeEventListener('wheel', onWheel);
                touch.kill();
            };
        },
        { scope: sectionRef, dependencies: [count] }
    );

    const project = projects[active];
    const { links = {} } = project;

    return (
        <section ref={sectionRef} id="projects" className={styles.showcase} aria-labelledby="projects-title">
            <h2 id="projects-title" className={styles.srOnly}>Projets</h2>

            <div ref={stageRef} className={`${styles.stage} ${webgl ? styles.webgl : ''}`}>
                {projects.map((p, i) => {
                    const media = visualOf(p);
                    const focus = media.focus ?? 0.5;
                    const common = {
                        ref: (el) => (mediaRefs.current[i] = el),
                        className: `${styles.media} ${i === active ? styles.mediaActive : ''}`,
                        // Point à garder dans le cadre (l'appareil), lu aussi par le rendu WebGL.
                        'data-focus': focus,
                        style: { objectPosition: `${focus * 100}% 50%` },
                    };
                    return media.type === 'video' ? (
                        <video
                            key={p.slug}
                            {...common}
                            src={media.src}
                            poster={media.poster || undefined}
                            muted
                            loop
                            playsInline
                            preload={i < 2 ? 'auto' : 'metadata'}
                            crossOrigin="anonymous"
                            aria-hidden="true"
                        />
                    ) : (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                            key={p.slug}
                            {...common}
                            src={media.src}
                            srcSet={srcSetOf(p, media.src)}
                            sizes={srcSetOf(p, media.src) ? SHOWCASE_SIZES : undefined}
                            alt={media.alt || ''}
                            loading={i === 0 ? 'eager' : 'lazy'}
                            decoding="async"
                        />
                    );
                })}
            </div>

            <div className={styles.scrim} aria-hidden="true" />

            {/* Toute la photo mène au projet ; les boutons gardent le clavier et les lecteurs d'écran. */}
            <Link href={`/projects/${project.slug}`} className={styles.cover} aria-hidden="true" tabIndex={-1} />

            <div className={styles.info} key={project.slug} aria-live="polite">
                <h3 className={styles.title}>{project.title}</h3>
                <p className={styles.meta}>
                    {project.category} · {project.year}
                </p>
                <p className={styles.tagline}>{project.tagline}</p>
                <div className={styles.links}>
                    <Link href={`/projects/${project.slug}`} className={`${styles.btn} ${styles.btnPrimary}`}>
                        Voir le projet
                    </Link>
                    {links.live ? (
                        <a href={links.live} target="_blank" rel="noopener noreferrer" className={`${styles.btn} ${styles.btnSecondary}`}>
                            Voir le site
                        </a>
                    ) : links.github ? (
                        <a href={links.github} target="_blank" rel="noopener noreferrer" className={`${styles.btn} ${styles.btnSecondary}`}>
                            Voir le code
                        </a>
                    ) : null}
                </div>
            </div>

            <p className={styles.counter} aria-label={`Projet ${active + 1} sur ${count}`}>
                <span className={styles.counterCurrent}>{String(active + 1).padStart(2, '0')}</span>
                <span className={styles.counterTotal}>{String(count).padStart(2, '0')}</span>
            </p>
        </section>
    );
}
