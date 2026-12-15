'use client';

import { motion, useScroll, useSpring } from 'framer-motion';
import styles from './ScrollProgress.module.css';

/**
 * Barre de progression fixée en bas de l'écran, qui se remplit au fil du
 * défilement de la page projet : on voit qu'il reste des choses à voir.
 */
export default function ScrollProgress() {
    const { scrollYProgress } = useScroll();
    const scaleX = useSpring(scrollYProgress, { stiffness: 220, damping: 32, restDelta: 0.001 });
    return (
        <div className={styles.track} aria-hidden="true">
            <motion.span className={styles.fill} style={{ scaleX }} />
        </div>
    );
}
