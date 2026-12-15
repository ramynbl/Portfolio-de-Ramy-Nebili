'use client';

import { useRef } from 'react';
import { useInView } from 'framer-motion';
import RichText from '../ui/RichText';
import styles from './Project.module.css';

/**
 * Résumé du projet : les mots en **gras** sont surlignés d'un aplat de
 * marque qui se dessine de gauche à droite, l'un après l'autre, quand le
 * texte entre dans l'écran (le même effet que le manifeste de l'accueil).
 */
export default function MarkedSummary({ text }) {
    const ref = useRef(null);
    const inView = useInView(ref, { once: true, amount: 0.6 });
    return (
        <div ref={ref} className={inView ? styles.marksOn : undefined}>
            <RichText text={text} className={styles.summary} />
        </div>
    );
}
