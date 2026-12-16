'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { motion, useMotionValueEvent, useScroll, useSpring, useTransform } from 'framer-motion';
import { FiArrowDown, FiDownload } from 'react-icons/fi';
import HeroLogo3D, { useStaticOnly } from './HeroLogo3D';
import { useReduce } from './TextFx';
import styles from './PinnedHero.module.css';

// Hero épinglé, en deux temps :
// 1. le R 3D seul, avec la disponibilité et les boutons ;
// 2. au scroll, le R glisse sur le côté et le manifeste arrive : les mots s'allument
//    un à un et les mots-clés se surlignent (même effet que le manifeste de l'accueil).
const KEYWORDS = new Set(['projets', 'clients', 'stocks', 'budgets']);
// Avancement du scroll (0 à 1) : début et fin de l'allumage du titre puis du chapô.
const TITLE_RANGE = [0.3, 0.64];
const LEAD_RANGE = [0.64, 0.8];

// Sépare la ponctuation du mot-clé : l'aplat ne couvre que le mot.
function splitKeyword(word) {
    const [, core = '', tail = ''] = word.match(/^([\p{L}]+)(.*)$/u) ?? [];
    return KEYWORDS.has(core.toLowerCase()) ? { core, tail } : null;
}

function LitWord({ word, progress, start }) {
    const key = splitKeyword(word);
    const opacity = useTransform(progress, [start, start + 0.05], [0.16, 1]);
    const size = useTransform(progress, [start + 0.03, start + 0.1], ['0% 100%', '100% 100%']);
    const color = useTransform(progress, [start + 0.03, start + 0.1], ['rgb(255, 255, 255)', 'rgb(20, 20, 20)']);

    return (
        <motion.span style={{ opacity }}>
            {key ? (
                <>
                    <motion.span className={styles.mark} style={{ backgroundSize: size, color }}>{key.core}</motion.span>
                    {key.tail}
                </>
            ) : (
                word
            )}
        </motion.span>
    );
}

// Texte entier, sans animation (mouvement réduit) : mots-clés déjà surlignés.
function MarkedText({ text }) {
    return text.split(' ').map((word, i) => {
        const key = splitKeyword(word);
        return (
            <span key={i}>
                {i > 0 ? ' ' : null}
                {key ? (
                    <>
                        <span className={styles.mark}>{key.core}</span>
                        {key.tail}
                    </>
                ) : (
                    word
                )}
            </span>
        );
    });
}

function LitText({ text, progress, range: [from, to] }) {
    const words = text.split(' ');
    return words.map((word, i) => (
        <span key={i}>
            {i > 0 ? ' ' : null}
            <LitWord word={word} progress={progress} start={from + ((to - from) * i) / words.length} />
        </span>
    ));
}

function Intro({ cv }) {
    return (
        <>
            <p className={styles.avail}>
                <span className={styles.dot} aria-hidden="true" /> Disponible immédiatement
            </p>
            <div className={styles.ctas}>
                {cv && (
                    <a href={cv} download className={`${styles.btn} ${styles.btnPrimary}`}>
                        Télécharger mon CV <FiDownload aria-hidden="true" />
                    </a>
                )}
                <Link href="/contact" className={`${styles.btn} ${styles.btnSecondary}`}>
                    Me contacter
                </Link>
            </div>
        </>
    );
}

export default function PinnedHero({ title, lead, cv }) {
    const reduce = useReduce();
    const noThreeD = useStaticOnly();
    const [failed, setFailed] = useState(false);
    const isStatic = reduce || noThreeD || failed;

    const wrap = useRef(null);
    const progressRef = useRef(0);
    const [left, setLeft] = useState(false);

    const { scrollYProgress } = useScroll({ target: wrap, offset: ['start start', 'end end'] });
    const p = useSpring(scrollYProgress, { stiffness: 140, damping: 32, mass: 0.4 });
    useMotionValueEvent(scrollYProgress, 'change', (v) => {
        progressRef.current = v;
        setLeft(v > 0.14);
    });

    const introOpacity = useTransform(p, [0.04, 0.18], [1, 0]);
    const introY = useTransform(p, [0.04, 0.18], [0, 40]);
    const textOpacity = useTransform(p, [0.2, 0.32], [0, 1]);
    const textY = useTransform(p, [0.2, 0.32], [48, 0]);

    if (isStatic) {
        // Mouvement réduit ou 3D indisponible : mêmes deux temps, sans épinglage.
        return (
            <section ref={wrap} className={`${styles.wrap} ${styles.static}`}>
                <div className={styles.sticky}>
                    <HeroLogo3D />
                    <div className={styles.intro}>
                        <Intro cv={cv} />
                    </div>
                </div>
                <div className={styles.manifesto}>
                    <h1 className={styles.title}><MarkedText text={title} /></h1>
                    <p className={styles.lead}><MarkedText text={lead} /></p>
                </div>
            </section>
        );
    }

    return (
        <section ref={wrap} className={styles.wrap}>
            <div className={styles.sticky} data-play>
                <HeroLogo3D progressRef={progressRef} onFail={() => setFailed(true)} />

                <motion.div className={styles.intro} style={{ opacity: introOpacity, y: introY }} inert={left}>
                    <Intro cv={cv} />
                    <span className={styles.hint} aria-hidden="true">
                        Scroll <FiArrowDown />
                    </span>
                </motion.div>

                <motion.div className={styles.manifesto} style={{ opacity: textOpacity, y: textY }}>
                    <h1 className={styles.title} aria-label={title}>
                        <LitText text={title} progress={p} range={TITLE_RANGE} />
                    </h1>
                    <p className={styles.lead}>
                        <LitText text={lead} progress={p} range={LEAD_RANGE} />
                    </p>
                </motion.div>
            </div>
        </section>
    );
}
