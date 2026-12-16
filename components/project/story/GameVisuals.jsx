'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import DeviceFrame from '../DeviceFrame';
import styles from './GameVisuals.module.css';

/* eslint-disable @next/next/no-img-element -- captures dans un écran mis à l'échelle */
/*
 * Visuels d'étape propres à un jeu mobile (Wiki.Learn), dans le même cadre
 * que ceux de Focus Defence. Chacun repart de zéro quand son étape s'affiche.
 */

const EASE = [0.22, 1, 0.36, 1];

/** La boucle de jeu : l'iPhone enchaîne les vrais écrans, l'étape en cours s'allume. */
export function Loop({ active, steps }) {
    const reduce = useReducedMotion();
    const [i, setI] = useState(0);
    useEffect(() => {
        if (!active || reduce) return undefined;
        const id = setInterval(() => setI((n) => (n + 1) % steps.length), 1250);
        return () => clearInterval(id);
    }, [active, reduce, steps.length]);
    const current = active ? i : 0;

    return (
        <div className={styles.loop}>
            <div className={styles.loopPhone}>
                <DeviceFrame type="iphone">
                    {steps.map((s, n) => (
                        <img key={s.shot} src={s.shot} alt="" className={`${styles.shot} ${styles.fade} ${n === current ? styles.on : ''}`} />
                    ))}
                </DeviceFrame>
            </div>
            <ol className={styles.loopSteps}>
                {steps.map((s, n) => (
                    <li key={s.label} className={n === current ? styles.lit : n < current ? styles.past : ''}>
                        {s.label}
                    </li>
                ))}
            </ol>
        </div>
    );
}

/** Un vrai carrousel d'écrans : flèches, glisser à la souris, swipe et trackpad. */
export function Carousel({ shots }) {
    const track = useRef(null);
    const drag = useRef(null);
    const stop = (e) => e.stopPropagation(); // pas de changement d'étape au glissé

    const go = (dir) => {
        const el = track.current;
        const item = el?.firstElementChild;
        if (!el || !item) return;
        el.scrollBy({ left: dir * (item.offsetWidth + 16), behavior: 'smooth' });
    };

    return (
        <div className={styles.carousel} onPointerDown={stop} onPointerUp={stop}>
            <ul
                ref={track}
                className={styles.track}
                aria-label="Écrans du jeu"
                tabIndex={0}
                onPointerDown={(e) => {
                    if (e.pointerType !== 'mouse') return;
                    drag.current = { x: e.clientX, left: track.current.scrollLeft };
                    track.current.setPointerCapture(e.pointerId);
                    track.current.dataset.dragging = '';
                }}
                onPointerMove={(e) => {
                    if (!drag.current) return;
                    track.current.scrollLeft = drag.current.left - (e.clientX - drag.current.x);
                }}
                onPointerUp={() => {
                    drag.current = null;
                    if (track.current) delete track.current.dataset.dragging;
                }}
            >
                {shots.map((s) => (
                    <li key={s.src} className={styles.slide}>
                        <DeviceFrame type="iphone">
                            <img src={s.src} alt={s.alt} className={styles.shot} draggable={false} />
                        </DeviceFrame>
                        <span className={styles.caption}>{s.caption}</span>
                    </li>
                ))}
            </ul>
            <div className={styles.arrows}>
                <button type="button" className={styles.arrow} onClick={() => go(-1)} aria-label="Écran précédent">
                    <FiChevronLeft aria-hidden="true" />
                </button>
                <button type="button" className={styles.arrow} onClick={() => go(1)} aria-label="Écran suivant">
                    <FiChevronRight aria-hidden="true" />
                </button>
            </div>
        </div>
    );
}

/** Des pages au lieu de points : elles s'envolent dans le livre, rejoué à chaque passage. */
export function Pages({ active, page, book, burst, counter }) {
    const reduce = useReducedMotion();
    const state = active || reduce ? 'done' : 'idle';
    return (
        <motion.div key={String(active)} className={styles.pages} initial={reduce ? 'done' : 'idle'} animate={state} aria-hidden="true">
            <motion.img
                src={burst}
                alt=""
                className={styles.burst}
                variants={{ idle: { scale: 0, rotate: -40 }, done: { scale: 1, rotate: 0 } }}
                transition={{ type: 'spring', stiffness: 200, damping: 12, delay: 1.35 }}
            />
            <motion.img
                src={book}
                alt=""
                className={styles.book}
                variants={{ idle: { scale: 0.6, opacity: 0.35, filter: 'grayscale(1)' }, done: { scale: 1, opacity: 1, filter: 'grayscale(0)' } }}
                transition={{ type: 'spring', stiffness: 260, damping: 14, delay: 1.3 }}
            />
            {Array.from({ length: 5 }, (_, i) => (
                <motion.img
                    key={i}
                    src={page}
                    alt=""
                    className={styles.page}
                    variants={{
                        idle: { left: `${6 + i * 18}%`, top: '66%', scale: 1, opacity: 1, rotate: (i - 2) * 8 },
                        done: { left: '43%', top: '22%', scale: 0.3, opacity: 0, rotate: 0 },
                    }}
                    transition={{ duration: 0.7, ease: EASE, delay: 0.25 + i * 0.16 }}
                />
            ))}
            <motion.p
                className={styles.counter}
                variants={{ idle: { opacity: 0, y: 16 }, done: { opacity: 1, y: 0 } }}
                transition={{ duration: 0.6, ease: EASE, delay: 1.5 }}
            >
                {counter}
            </motion.p>
        </motion.div>
    );
}

/**
 * Le développement : l'écran du quiz, et ses composants React qui s'entourent
 * un à un, avec leur vrai nom dans le code (positions mesurées sur le site, en 390 px).
 */
export function Components({ active, shot, parts }) {
    const reduce = useReducedMotion();
    return (
        <div className={styles.dev} key={String(active)}>
            <div className={styles.devPhone}>
                <DeviceFrame type="iphone">
                    <img src={shot} alt="" className={styles.shot} />
                    {parts.map((p, i) => (
                        <motion.span
                            key={p.name}
                            className={styles.box}
                            style={{ left: p.box[0], top: p.box[1], width: p.box[2], height: p.box[3] }}
                            initial={reduce ? false : { opacity: 0, scale: 1.08 }}
                            animate={active || reduce ? { opacity: 1, scale: 1 } : undefined}
                            transition={{ duration: 0.35, ease: EASE, delay: 0.4 + i * 0.7 }}
                        />
                    ))}
                </DeviceFrame>
            </div>
            <ul className={styles.devList}>
                {parts.map((p, i) => (
                    <motion.li
                        key={p.name}
                        initial={reduce ? false : { opacity: 0, x: -12 }}
                        animate={active || reduce ? { opacity: 1, x: 0 } : undefined}
                        transition={{ duration: 0.35, ease: EASE, delay: 0.45 + i * 0.7 }}
                    >
                        <strong>{p.name}</strong>
                        <span>{p.role}</span>
                    </motion.li>
                ))}
            </ul>
        </div>
    );
}
