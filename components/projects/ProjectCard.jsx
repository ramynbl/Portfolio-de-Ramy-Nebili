'use client';

import { useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { FiArrowUpRight } from 'react-icons/fi';
import styles from './ProjectCard.module.css';

const EASE = [0.22, 1, 0.36, 1];

/**
 * Carte projet réutilisable (page /projects, puis « Projet suivant »).
 *
 * size     'wide' (toute la largeur) ou 'standard'
 * priority précharge l'image (cartes visibles au chargement)
 *
 * Au repos, seul le titre est posé sur le visuel (choix de Ramy, 15 déc.).
 * Au survol ou au focus clavier : type, année, accroche et rôle remontent
 * sous le titre et l'image zoome (pas de pastille qui suit la souris : retirée
 * à la demande de Ramy, le détail suffit).
 * Sur écran tactile, sans survol : titre et type seulement.
 * Entrée : le visuel se dévoile du bas vers le haut. Scroll : légère parallaxe.
 * Mouvement réduit : apparition en fondu, sans parallaxe ni déplacement.
 */
export default function ProjectCard({ project, size = 'standard', priority = false }) {
    const mediaRef = useRef(null);
    const reduce = useReducedMotion();

    const visual = project.showcase || project.cover;
    const focus = project.showcase?.focus ?? 0.5;
    const wide = size === 'wide';

    // Parallaxe : l'image (agrandie de 14 %) glisse de -6 % à 6 % pendant la traversée.
    const { scrollYProgress } = useScroll({ target: mediaRef, offset: ['start end', 'end start'] });
    const parallax = useTransform(scrollYProgress, [0, 1], reduce ? ['0%', '0%'] : ['-6%', '6%']);

    const reveal = reduce
        ? {
              hidden: { opacity: 0, clipPath: 'inset(0% 0% 0% 0%)' },
              shown: { opacity: 1, clipPath: 'inset(0% 0% 0% 0%)', transition: { duration: 0.4 } },
          }
        : {
              hidden: { clipPath: 'inset(100% 0% 0% 0%)' },
              shown: { clipPath: 'inset(0% 0% 0% 0%)', transition: { duration: 1.1, ease: EASE } },
          };

    const settle = reduce
        ? { hidden: { scale: 1 }, shown: { scale: 1 } }
        : {
              hidden: { scale: 1.25 },
              shown: { scale: 1, transition: { duration: 1.4, ease: EASE } },
          };

    const rise = reduce
        ? { hidden: { opacity: 0, y: 0 }, shown: { opacity: 1, y: 0, transition: { duration: 0.4 } } }
        : {
              hidden: { opacity: 0, y: 24 },
              shown: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE, delay: 0.45 } },
          };

    return (
        <motion.div
            className={`${styles.card} ${wide ? styles.wide : ''}`}
            initial="hidden"
            whileInView="shown"
            viewport={{ once: true, amount: 0.2 }}
        >
            <Link
                href={`/projects/${project.slug}`}
                className={styles.link}
                data-morph
            >
                <motion.div ref={mediaRef} className={styles.media} variants={reveal}>
                    <motion.div className={styles.parallax} style={{ y: parallax }}>
                        <motion.div className={styles.zoom} variants={settle} data-morph-source>
                            <Image
                                src={visual.src}
                                alt={visual.alt}
                                fill
                                sizes={wide ? '92vw' : '(max-width: 900px) 92vw, 46vw'}
                                className={styles.image}
                                style={{ objectPosition: `${focus * 100}% 50%` }}
                                {...(priority ? { preload: true } : { loading: 'lazy' })}
                            />
                        </motion.div>
                    </motion.div>

                    <span className={styles.shade} aria-hidden="true" />

                    <motion.div className={styles.caption} variants={rise}>
                        <div className={styles.row}>
                            <h2 className={styles.name}>{project.title}</h2>
                            <FiArrowUpRight className={styles.arrow} aria-hidden="true" />
                        </div>
                        <div className={styles.more}>
                            <div className={styles.moreInner}>
                                <p className={styles.meta}>
                                    {project.category} · {project.year}
                                </p>
                                <p className={styles.tagline}>{project.tagline}</p>
                                {project.role && (
                                    <p className={styles.role}>
                                        <span className={styles.roleLabel}>Mon rôle</span> {project.role}
                                    </p>
                                )}
                            </div>
                        </div>
                    </motion.div>

                </motion.div>
            </Link>
        </motion.div>
    );
}
