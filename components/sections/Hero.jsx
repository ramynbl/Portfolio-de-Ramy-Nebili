'use client';

import { useRef, useSyncExternalStore } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { isHeroWaiting, subscribeLoader } from '@/lib/loader';
import styles from './Hero.module.css';

// Courbe de sortie exponentielle : départ franc, arrivée très douce.
const EASE_OUT = [0.22, 1, 0.36, 1];

/**
 * Hero éditorial en deux colonnes : la promesse à gauche, le portrait
 * détouré à droite, posé sur un aplat de la couleur de marque et coupé
 * par le bord de l'écran. Un seul <h1> : la ligne nom et métier, pour le référencement.
 */
export default function Hero({ hero, photo, name }) {
    const sectionRef = useRef(null);
    const reduce = useReducedMotion();
    // Pendant le loader ou la transition, le texte et le portrait attendent que l'aplat se range.
    const waiting = useSyncExternalStore(subscribeLoader, isHeroWaiting, () => false);

    // Parallaxe légère : le portrait glisse moins vite que la page.
    const { scrollYProgress } = useScroll({
        target: sectionRef,
        offset: ['start start', 'end start'],
    });
    const photoY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 90]);
    const panelY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 40]);

    // En mouvement réduit, on pose quand même l'état final : le HTML serveur
    // arrive avec l'état de départ (caché), il faut l'en sortir.
    const still = (to) => ({ animate: to, transition: { duration: 0 } });

    const reveal = (delay) =>
        reduce
            ? still({ y: 0 })
            : {
                  initial: { y: '105%' },
                  animate: { y: waiting ? '105%' : 0 },
                  transition: waiting ? { duration: 0 } : { duration: 0.9, ease: EASE_OUT, delay },
              };

    const fade = (delay) =>
        reduce
            ? still({ opacity: 1, y: 0 })
            : {
                  initial: { opacity: 0, y: 12 },
                  animate: waiting ? { opacity: 0, y: 12 } : { opacity: 1, y: 0 },
                  transition: waiting ? { duration: 0 } : { duration: 0.7, ease: EASE_OUT, delay },
              };

    return (
        <section ref={sectionRef} className={styles.hero}>
            <div className={styles.inner}>
                <div className={styles.content}>
                    {/* Le slogan reste le plus gros texte, mais le h1 (lu par Google) porte le nom et le métier. */}
                    <p className={styles.title}>
                        {hero.title.map((line, i) => (
                            <span key={line} className={styles.lineMask}>
                                <motion.span
                                    className={`${styles.line} ${i === hero.title.length - 1 ? styles.lineAccent : ''}`}
                                    {...reveal(0.1 + i * 0.12)}
                                >
                                    {line}
                                </motion.span>
                            </span>
                        ))}
                    </p>

                    <motion.h1 className={styles.role} {...fade(0.45)}>
                        {hero.role}
                    </motion.h1>

                    <motion.ul className={styles.services} aria-label="Ce que je fais" {...fade(0.55)}>
                        {hero.services.map((service) => (
                            <li key={service}>{service}</li>
                        ))}
                    </motion.ul>

                    <motion.p className={styles.availability} {...fade(0.65)}>
                        <span className={styles.dot} aria-hidden="true"></span>
                        {hero.availability}
                    </motion.p>

                    <motion.div className={styles.ctas} {...fade(0.75)}>
                        {hero.ctas.map((cta) => (
                            <Link
                                key={cta.label}
                                href={cta.href}
                                className={`${styles.btn} ${cta.variant === 'primary' ? styles.btnPrimary : styles.btnSecondary}`}
                            >
                                {cta.label}
                            </Link>
                        ))}
                    </motion.div>
                </div>

                <div className={styles.visual}>
                    <motion.div
                        className={styles.panel}
                        data-loader-panel=""
                        style={{ y: panelY }}
                        aria-hidden="true"
                        {...(reduce
                            ? still({ clipPath: 'inset(0% 0 0 0)' })
                            : {
                                  initial: { clipPath: 'inset(100% 0 0 0)' },
                                  animate: { clipPath: 'inset(0% 0 0 0)' },
                                  transition: { duration: 1, ease: EASE_OUT, delay: 0.15 },
                              })}
                    />
                    <motion.div
                        className={styles.photoWrap}
                        style={{ y: photoY }}
                        {...fade(0.35)}
                    >
                        <Image
                            src={photo}
                            alt={`Portrait de ${name}`}
                            fill
                            sizes="(max-width: 900px) 90vw, 46vw"
                            className={styles.photo}
                            loading="eager"
                            fetchPriority="high"
                        />
                    </motion.div>
                </div>
            </div>
        </section>
    );
}
