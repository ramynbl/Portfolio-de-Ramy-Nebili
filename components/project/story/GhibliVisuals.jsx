'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import styles from './GhibliVisuals.module.css';

/*
 * Visuels d'étape de Memories of Ghibli, dans le cadre 16:10 des étapes :
 * des vidéos du jeu filmées dans des mockups photo, et les paliers de progression.
 */

const EASE = [0.22, 1, 0.36, 1];

/**
 * Une vidéo du jeu, filmée dans un mockup photo : elle tourne quand l'étape est active.
 * `notes` (optionnel) : des repères posés sur la vidéo, qui défilent un à un ;
 * avec `notesLeft`, ils restent tous visibles, empilés dans le vide à gauche du mockup.
 */
export function SceneVideo({ active, src, poster, alt, notes, notesLeft }) {
    const reduce = useReducedMotion();
    const ref = useRef(null);

    useEffect(() => {
        const v = ref.current;
        if (!v) return;
        if (active && !reduce) {
            v.currentTime = 0;
            v.play().catch(() => {});
        } else {
            v.pause();
        }
    }, [active, reduce]);

    const [n, setN] = useState(0);
    useEffect(() => {
        if (!active || !notes?.length || notesLeft) return undefined;
        const id = setInterval(() => setN((k) => (k + 1) % notes.length), 2800);
        return () => {
            clearInterval(id);
            setN(0);
        };
    }, [active, notes, notesLeft]);

    return (
        <div className={styles.full}>
            <video
                ref={ref}
                className={styles.video}
                src={src}
                poster={poster}
                muted
                loop
                playsInline
                preload="metadata"
                controls={reduce || undefined}
                aria-label={alt}
            />
            {notes?.length > 0 && notesLeft && (
                <ul className={styles.notesLeft} key={String(active)}>
                    {notes.map((note, i) => (
                        <motion.li
                            key={note.name}
                            initial={reduce ? false : { opacity: 0, y: 14 }}
                            animate={active || reduce ? { opacity: 1, y: 0 } : undefined}
                            transition={{ duration: 0.45, ease: EASE, delay: 0.5 + i * 0.5 }}
                        >
                            <strong>{note.name}</strong>
                            <span>{note.role}</span>
                        </motion.li>
                    ))}
                </ul>
            )}
            {notes?.length > 0 && !notesLeft && (
                <ul className={styles.notes}>
                    {notes.map((note, i) => (
                        <li key={note.name} className={i === n ? styles.noteOn : ''} aria-hidden={i !== n}>
                            <strong>{note.code ? <code>{note.name}</code> : note.name}</strong>
                            <span>{note.role}</span>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}

/** Les paliers : le compteur de souvenirs monte, chaque palier débloque sa récompense. */
export function Milestones({ active, total, rewards }) {
    const reduce = useReducedMotion();
    const [count, setCount] = useState(reduce ? total : 0);

    useEffect(() => {
        if (reduce) return undefined;
        if (!active) return undefined;
        let n = 0;
        const id = setInterval(() => {
            n += 1;
            setCount(n);
            if (n >= total) clearInterval(id);
        }, 110);
        return () => clearInterval(id);
    }, [active, reduce, total]);

    const shown = reduce ? total : active ? count : 0;

    return (
        <div className={styles.milestones}>
            <p className={styles.counter}>
                <strong>{shown}</strong> / {total} souvenirs
            </p>
            <div className={styles.track} aria-hidden="true">
                <span className={styles.fill} style={{ width: `${(shown / total) * 100}%` }} />
                {rewards.map((r) => (
                    <span key={r.at} className={`${styles.tick} ${shown >= r.at ? styles.tickOn : ''}`} style={{ left: `${(r.at / total) * 100}%` }} />
                ))}
            </div>
            <ul className={styles.rewards}>
                {rewards.map((r) => {
                    const on = shown >= r.at;
                    return (
                        <li key={r.at} className={on ? styles.unlocked : ''}>
                            <motion.img
                                src={r.icon}
                                alt=""
                                animate={on ? { scale: [1, 1.25, 1], opacity: 1 } : { scale: 1, opacity: 0.35 }}
                                transition={{ duration: 0.45, ease: EASE }}
                            />
                            <strong>{r.label}</strong>
                            <span>{r.at} souvenirs</span>
                        </li>
                    );
                })}
            </ul>
        </div>
    );
}
