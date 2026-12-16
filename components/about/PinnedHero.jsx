'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { motion, useMotionValueEvent, useScroll, useSpring, useTransform } from 'framer-motion';
import { FiArrowDown, FiDownload } from 'react-icons/fi';
import HeroLogo3D from './HeroLogo3D';
import { useReduce } from './TextFx';
import styles from './PinnedHero.module.css';

// Hero épinglé : ~3,5 écrans de scroll. Le texte s'allume mot par mot avec la molette,
// le R 3D glisse au centre en grossissant, puis les boutons arrivent sur le R.
const DIM = 'rgba(255, 255, 255, 0.22)';
const KEYWORDS = new Set(['projets', 'clients', 'stocks', 'budgets']);

function ScrollWord({ word, progress, start, end }) {
    const key = KEYWORDS.has(word.toLowerCase().replace(/[^a-zà-ÿ]/g, ''));
    const color = useTransform(progress, [start, end], [DIM, key ? 'rgb(233, 180, 76)' : 'rgb(255, 255, 255)']);
    return <motion.span style={{ color }}>{word}</motion.span>;
}

function ScrollText({ text, progress, from, to }) {
    const words = text.split(' ');
    const n = words.length;
    return words.map((w, i) => {
        const start = from + ((to - from) * i) / n;
        return (
            <span key={i}>
                <ScrollWord word={w} progress={progress} start={start} end={start + 0.07} />
                {i < n - 1 ? ' ' : null}
            </span>
        );
    });
}

function Ctas({ cv, inert }) {
    return (
        <div className={styles.ctas} inert={inert}>
            {cv && (
                <a href={cv} download className={`${styles.btn} ${styles.btnPrimary}`}>
                    Télécharger mon CV <FiDownload aria-hidden="true" />
                </a>
            )}
            <Link href="/contact" className={`${styles.btn} ${styles.btnSecondary}`}>
                Me contacter
            </Link>
        </div>
    );
}

export default function PinnedHero({ title, lead, cv }) {
    const reduce = useReduce();
    const wrap = useRef(null);
    const progressRef = useRef(0);
    const [late, setLate] = useState(false);

    const { scrollYProgress } = useScroll({ target: wrap, offset: ['start start', 'end end'] });
    const p = useSpring(scrollYProgress, { stiffness: 140, damping: 32, mass: 0.4 });
    useMotionValueEvent(scrollYProgress, 'change', (v) => {
        progressRef.current = v;
        setLate(v > 0.62);
    });

    const copyOpacity = useTransform(p, [0.4, 0.62], [1, 0]);
    const copyY = useTransform(p, [0.4, 0.62], [0, -48]);
    const copyBlur = useTransform(p, [0.4, 0.62], ['blur(0px)', 'blur(10px)']);
    const finalOpacity = useTransform(p, [0.7, 0.86], [0, 1]);
    const finalY = useTransform(p, [0.7, 0.86], [40, 0]);
    const hintOpacity = useTransform(p, [0, 0.07], [1, 0]);

    if (reduce) {
        // Mouvement réduit : hero statique, texte entier, pas d'épinglage.
        return (
            <section className={`${styles.wrap} ${styles.static}`}>
                <div className={styles.sticky}>
                    <HeroLogo3D />
                    <div className={styles.copy}>
                        <h1 className={styles.title}>{title}</h1>
                        <p className={styles.lead}>{lead}</p>
                        <Ctas cv={cv} />
                    </div>
                </div>
            </section>
        );
    }

    return (
        <section ref={wrap} className={styles.wrap}>
            <div className={styles.sticky}>
                <HeroLogo3D progressRef={progressRef} />

                <motion.div className={styles.copy} style={{ opacity: copyOpacity, y: copyY, filter: copyBlur }}>
                    <h1 className={styles.title} aria-label={title}>
                        <ScrollText text={title} progress={p} from={-0.1} to={0.3} />
                    </h1>
                    <p className={styles.lead} aria-label={lead}>
                        <ScrollText text={lead} progress={p} from={0.26} to={0.42} />
                    </p>
                    <Ctas cv={cv} inert={late} />
                </motion.div>

                <motion.div className={styles.final} style={{ opacity: finalOpacity, y: finalY }} inert={!late}>
                    <p className={styles.avail}>
                        <span className={styles.dot} aria-hidden="true" /> Disponible immédiatement
                    </p>
                    <Ctas cv={cv} inert={!late} />
                </motion.div>

                <motion.div className={styles.hint} style={{ opacity: hintOpacity }} aria-hidden="true">
                    Scroll <FiArrowDown />
                </motion.div>
            </div>
        </section>
    );
}
