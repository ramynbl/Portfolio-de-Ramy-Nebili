'use client';

import { useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { FiArrowLeft } from 'react-icons/fi';
import ScrollHint from './ScrollHint';
import useLiquidTrail from '@/components/webgl/useLiquidTrail';
import styles from './Project.module.css';

/**
 * Ouverture d'une page projet : le visuel Flow en plein écran, le titre posé
 * dessus. Le visuel porte le nom de transition `project-visual` : la vignette
 * cliquée sur /projects grandit jusqu'à lui (voir PageTransition).
 * Au survol, la même traînée liquide que la vitrine de l'accueil déforme le visuel.
 */
export default function ProjectHero({ project }) {
    const visual = project.showcase || project.cover;
    const focus = project.showcase?.focus ?? 0.5;
    const sectionRef = useRef(null);
    const stageRef = useRef(null);
    const mediaRef = useRef(null);
    useLiquidTrail(stageRef, mediaRef, sectionRef);

    return (
        <section ref={sectionRef} className={styles.hero}>
            {visual && (
                <div ref={stageRef} className={styles.heroVisual} data-morph-hero style={{ viewTransitionName: 'project-visual' }}>
                    {visual.type === 'video' ? (
                        <video ref={mediaRef} data-focus={focus} className={styles.heroMedia} autoPlay loop muted playsInline poster={visual.poster || undefined} aria-label={visual.alt}>
                            <source src={visual.src} type="video/mp4" />
                        </video>
                    ) : (
                        <Image
                            ref={mediaRef}
                            data-focus={focus}
                            src={visual.src}
                            alt={visual.alt || project.title}
                            fill
                            sizes="100vw"
                            preload
                            className={styles.heroMedia}
                            style={{ objectPosition: `${focus * 100}% 50%` }}
                        />
                    )}
                </div>
            )}
            <span className={styles.heroShade} aria-hidden="true" />

            <div className={`container ${styles.heroInner}`}>
                <Link href="/projects" className={styles.backLink}>
                    <FiArrowLeft aria-hidden="true" /> Tous les projets
                </Link>
                <h1 className={styles.title}>{project.title}</h1>
                {project.tagline && <p className={styles.tagline}>{project.tagline}</p>}
            </div>
            <ScrollHint />
        </section>
    );
}
