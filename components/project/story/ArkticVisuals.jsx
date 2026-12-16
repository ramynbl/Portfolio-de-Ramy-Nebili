'use client';

import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { FiDownload, FiTrash2, FiCheck } from 'react-icons/fi';
import DeviceFrame from '../DeviceFrame';
import styles from './ArkticVisuals.module.css';

/* eslint-disable @next/next/no-img-element -- captures dans un écran mis à l'échelle */
/*
 * Visuels d'étape d'Arktic, dans le cadre 16:10 des étapes. Chacun repart
 * de zéro quand son étape s'affiche (`active`), et reste fixe en mouvement réduit.
 */

const EASE = [0.22, 1, 0.36, 1];

/** Avance un compteur de 0 à `to` tant que l'étape est affichée. */
function useTicker(active, to, ms) {
    const reduce = useReducedMotion();
    const [n, setN] = useState(0);
    useEffect(() => {
        if (!active || reduce) return undefined;
        const id = setInterval(() => setN((v) => (v >= to ? v : v + 1)), ms);
        return () => clearInterval(id);
    }, [active, reduce, to, ms]);
    if (reduce) return to;
    return active ? n : 0;
}

/** Le problème : les inscriptions dans une conversation de groupe, qui déborde. */
export function Chat({ active, messages }) {
    const n = useTicker(active, messages.length, 520);
    return (
        <div className={styles.chat}>
            <div className={styles.thread} aria-hidden="true">
                <div className={styles.threadInner} style={{ transform: `translateY(${-Math.max(0, n - 5) * 56}px)` }}>
                    {messages.map((m, i) => (
                        <p key={i} className={`${styles.bubble} ${i % 3 === 2 ? styles.mine : ''} ${i < n ? styles.in : ''}`}>
                            {m}
                        </p>
                    ))}
                </div>
            </div>
            <div className={styles.tally}>
                <span className={styles.tallyLabel}>Inscrits</span>
                <span className={styles.tallyValue}>?</span>
                <span className={styles.tallyNote}>à recompter à la main</span>
            </div>
        </div>
    );
}

/** L'inscription : le vrai formulaire, et la jauge qui se remplit jusqu'à « Complet ». */
export function Gauge({ active, shot, max }) {
    const n = useTicker(active, max, 160);
    const full = n >= max;
    return (
        <div className={styles.gauge}>
            <div className={styles.phone}>
                <DeviceFrame type="iphone">
                    <img src={shot} alt="" className={styles.shot} />
                </DeviceFrame>
            </div>
            <div className={styles.meter}>
                <span className={styles.meterLabel}>Places prises</span>
                <span className={styles.meterValue}>
                    {n}/{max}
                </span>
                <span className={styles.bar}>
                    <span style={{ transform: `scaleX(${n / max})` }} />
                </span>
                <span className={`${styles.full} ${full ? styles.fullOn : ''}`}>
                    <FiCheck aria-hidden="true" /> Complet
                </span>
            </div>
        </div>
    );
}

/** L'admin : la liste des inscrits (anonymisée), sélectionnée puis exportée en CSV. */
export function Admin({ active, rows = 6 }) {
    const reduce = useReducedMotion();
    const n = useTicker(active, rows + 2, 360);
    const exported = n >= rows + 2;
    return (
        <div className={styles.admin}>
            <div className={styles.panel} data-ui>
                <div className={styles.panelHead}>
                    <strong>Inscriptions</strong>
                    <span className={styles.actions}>
                        <span className={styles.btnGhost}>
                            <FiTrash2 aria-hidden="true" /> Supprimer
                        </span>
                        <span className={`${styles.btn} ${exported ? styles.pressed : ''}`}>
                            <FiDownload aria-hidden="true" /> Exporter en CSV
                        </span>
                    </span>
                </div>
                <div className={`${styles.row} ${styles.rowHead}`}>
                    <span />
                    <span>Nom</span>
                    <span>Email</span>
                    <span>Téléphone</span>
                </div>
                {Array.from({ length: rows }, (_, i) => (
                    <div key={i} className={styles.row}>
                        <span className={`${styles.check} ${i < n ? styles.checked : ''}`}>{i < n && <FiCheck aria-hidden="true" />}</span>
                        <span className={styles.blur} style={{ width: `${58 + ((i * 17) % 30)}%` }} />
                        <span className={styles.blur} style={{ width: `${70 + ((i * 11) % 25)}%` }} />
                        <span className={styles.blur} style={{ width: '64%' }} />
                    </div>
                ))}
            </div>
            <motion.span
                className={styles.file}
                initial={false}
                animate={exported || reduce ? { opacity: 1, y: 0 } : { opacity: 0, y: -24 }}
                transition={{ duration: 0.5, ease: EASE }}
            >
                inscriptions.csv
            </motion.span>
        </div>
    );
}

/** Le contenu à jour : l'asso change la date dans le CMS, et le site suit. */
export function Cms({ active, before, after, place }) {
    const reduce = useReducedMotion();
    const steps = before.length + after.length;
    const n = useTicker(active, steps, 55);
    const typed = reduce || n >= steps ? after : n < before.length ? before.slice(0, before.length - n) : after.slice(0, n - before.length);
    const done = reduce || n >= steps;
    return (
        <div className={styles.cms}>
            <div className={styles.editor}>
                <span className={styles.editorLabel}>Prochain événement</span>
                <span className={styles.field}>
                    {typed}
                    {!done && <span className={styles.caret} />}
                </span>
                <span className={`${styles.publish} ${done ? styles.pressed : ''}`}>Publier</span>
            </div>
            <span className={styles.arrow} aria-hidden="true" />
            <div className={styles.site} data-ui>
                <span className={styles.siteTitle}>Session Escalade Arkose</span>
                <span className={styles.siteLine}>{place}</span>
                <motion.span
                    key={done ? 'after' : 'before'}
                    className={styles.siteDate}
                    initial={reduce ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, ease: EASE }}
                >
                    {done ? after : before}
                </motion.span>
            </div>
        </div>
    );
}
