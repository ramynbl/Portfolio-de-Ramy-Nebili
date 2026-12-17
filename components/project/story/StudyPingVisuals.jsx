'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import styles from './StudyPingVisuals.module.css';

/**
 * Diaporama de mises en situation (identité de marque) : les images se
 * suivent en fondu toutes les 3 secondes, seulement quand l'étape est affichée.
 */
export function Slideshow({ active, slides = [] }) {
    const reduce = useReducedMotion();
    const [i, setI] = useState(0);

    useEffect(() => {
        if (!active || reduce || slides.length < 2) return;
        const id = setInterval(() => setI((n) => (n + 1) % slides.length), 3000);
        return () => clearInterval(id);
    }, [active, reduce, slides.length]);

    const s = slides[i];
    if (!s) return null;

    return (
        <div className={styles.slides}>
            <AnimatePresence initial={false}>
                <motion.div
                    key={s.src}
                    className={styles.slide}
                    initial={{ opacity: 0, scale: 1.03 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                >
                    <Image src={s.src} alt={s.alt} fill sizes="(max-width: 900px) 100vw, 60vw" />
                </motion.div>
            </AnimatePresence>
            {slides.length > 1 && (
                <div className={styles.dots}>
                    {slides.map((d, k) => (
                        <button
                            key={d.src}
                            type="button"
                            aria-label={`Voir la mise en situation ${k + 1} : ${d.label}`}
                            aria-current={k === i}
                            className={k === i ? styles.dotOn : styles.dot}
                            onClick={() => setI(k)}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}
