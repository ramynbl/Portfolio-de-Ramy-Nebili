'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { FiRotateCcw } from 'react-icons/fi';
import RichText from '../ui/RichText';
import Reveal from './Reveal';
import StepVisual from './StepVisuals';
import styles from './ProjectProcess.module.css';

const AUTOPLAY_MS = 6500;
const COLS = 12;
const ROWS = 8;
const HALF_MS = 620; // temps pour couvrir tout le visuel, avant d'afficher le suivant

/* Délai de chaque case : la vague monte du bas vers le haut, un peu désordonnée,
   comme le balayage pixelisé de la vitrine des projets. */
const CELLS = Array.from({ length: COLS * ROWS }, (_, i) => {
    const row = Math.floor(i / COLS);
    const col = i % COLS;
    const jitter = ((col * 7 + row * 13) % 5) * 14;
    return (ROWS - 1 - row) * 28 + jitter;
});

/**
 * Le projet de l'audit à la livraison. Les chips filtrent les étapes ;
 * les étapes avancent seules (chrono rond dans la chip active),
 * avec un balayage pixelisé entre deux visuels. Pause au survol, au focus
 * et hors de l'écran. Swipe sur téléphone. Clavier : flèches, Début, Fin.
 * En mouvement réduit : pas de lecture automatique ni de balayage.
 */
// Visuels animés une seule fois : eux seuls ont besoin du bouton Rejouer.
const ONE_SHOT = new Set(['audit', 'pages', 'components', 'chat', 'gauge', 'admin', 'cms', 'milestones']);

export default function ProjectProcess({ steps, title, heading = 'De l\'audit à la livraison' }) {
    const [active, setActive] = useState(0); // chip sélectionnée
    const [shown, setShown] = useState(0); // visuel affiché (change sous le balayage)
    const [wipe, setWipe] = useState(0); // relance l'animation des cases
    const [replay, setReplay] = useState(0); // relance le visuel affiché
    const [hover, setHover] = useState(false);
    const [inView, setInView] = useState(false);
    const section = useRef(null);
    const tabs = useRef([]);
    const timer = useRef(0);
    const swipe = useRef(null);
    const reduce = useReducedMotion();

    useEffect(() => {
        const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.4 });
        io.observe(section.current);
        return () => io.disconnect();
    }, []);

    useEffect(() => () => clearTimeout(timer.current), []);

    const select = (i, focus = false) => {
        const n = (i + steps.length) % steps.length;
        if (focus) tabs.current[n]?.focus();
        if (n === active) return;
        setActive(n);
        clearTimeout(timer.current);
        if (reduce) {
            setShown(n);
            return;
        }
        setWipe((w) => w + 1);
        timer.current = setTimeout(() => setShown(n), HALF_MS);
    };

    const onKey = (e) => {
        if (e.key === 'ArrowRight') select(active + 1, true);
        else if (e.key === 'ArrowLeft') select(active - 1, true);
        else if (e.key === 'Home') select(0, true);
        else if (e.key === 'End') select(steps.length - 1, true);
        else return;
        e.preventDefault();
    };

    const playing = !reduce && !hover && inView;
    const step = steps[active];

    return (
        <section
            ref={section}
            className={`container ${styles.process}`}
            aria-labelledby="parcours"
            onPointerEnter={(e) => e.pointerType === 'mouse' && setHover(true)}
            onPointerLeave={() => setHover(false)}
            onFocus={() => setHover(true)}
            onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setHover(false)}
        >
            <Reveal as="h2" className={styles.heading}>
                <span id="parcours">{heading}</span>
            </Reveal>

            <Reveal delay={0.08}>
                <div role="tablist" aria-label="Étapes du projet" className={styles.tabs} onKeyDown={onKey}>
                    {steps.map((s, i) => (
                        <button
                            key={s.step}
                            ref={(el) => (tabs.current[i] = el)}
                            role="tab"
                            id={`etape-${i}`}
                            aria-selected={i === active}
                            aria-controls="etape-panneau"
                            tabIndex={i === active ? 0 : -1}
                            className={`${styles.tab} ${i === active ? styles.on : ''}`}
                            onClick={() => select(i)}
                        >
                            {i === active && (
                                <motion.span
                                    layoutId="process-mark"
                                    className={styles.mark}
                                    transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 36 }}
                                />
                            )}
                            {/* Chrono rond : chaque chip a son cercle, celui de l'étape active se dessine. */}
                            <svg className={styles.ring} viewBox="0 0 16 16" aria-hidden="true">
                                <circle cx="8" cy="8" r="6" className={styles.ringTrack} />
                                {i === active && !reduce && (
                                    <circle
                                        key={`${active}-${wipe}`}
                                        cx="8"
                                        cy="8"
                                        r="6"
                                        pathLength="1"
                                        className={styles.ringArc}
                                        style={{ animationDuration: `${AUTOPLAY_MS}ms`, animationPlayState: playing ? 'running' : 'paused' }}
                                        onAnimationEnd={() => select(active + 1)}
                                    />
                                )}
                            </svg>
                            <span className={styles.label}>{s.step}</span>
                        </button>
                    ))}
                </div>
            </Reveal>

            <div id="etape-panneau" role="tabpanel" aria-labelledby={`etape-${active}`} className={styles.panel}>
                <div
                    className={styles.stage}
                    onPointerDown={(e) => (swipe.current = { x: e.clientX, y: e.clientY })}
                    onPointerUp={(e) => {
                        const s = swipe.current;
                        swipe.current = null;
                        if (!s) return;
                        const dx = e.clientX - s.x;
                        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(e.clientY - s.y)) select(active + (dx < 0 ? 1 : -1));
                    }}
                >
                    {steps.map((s, i) => (
                        <div key={s.step} className={`${styles.layer} ${i === shown ? styles.shown : ''}`} aria-hidden={i !== shown}>
                            <StepVisual key={i === shown ? replay : 'idle'} step={s} active={i === shown && inView} title={title} />
                        </div>
                    ))}

                    {!reduce && ONE_SHOT.has(steps[shown]?.visual?.type) && (
                        <button
                            type="button"
                            className={styles.replay}
                            onPointerDown={(e) => e.stopPropagation()}
                            onPointerUp={(e) => e.stopPropagation()}
                            onClick={() => setReplay((r) => r + 1)}
                        >
                            <FiRotateCcw aria-hidden="true" /> Rejouer
                        </button>
                    )}

                    {!reduce && wipe > 0 && (
                        <div key={wipe} className={styles.pixels} aria-hidden="true">
                            {CELLS.map((d, i) => (
                                <span key={i} style={{ animationDelay: `${d}ms` }} />
                            ))}
                        </div>
                    )}
                </div>

                <motion.div
                    key={active}
                    className={styles.text}
                    initial={reduce ? false : { opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.45, delay: reduce ? 0 : 0.2, ease: [0.22, 1, 0.36, 1] }}
                >
                    <h3 className={styles.stepTitle}>{step.step}</h3>
                    <RichText text={step.body} className={styles.stepBody} />
                    {steps.length > 1 && (
                        <button type="button" className={styles.next} onClick={() => select(active + 1)}>
                            {active < steps.length - 1 ? `Étape suivante : ${steps[active + 1].step}` : 'Revenir au début'}
                        </button>
                    )}
                </motion.div>
            </div>
        </section>
    );
}
