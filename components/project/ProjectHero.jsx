import Image from 'next/image';
import Link from 'next/link';
import { FiArrowLeft } from 'react-icons/fi';
import ScrollHint from './ScrollHint';
import styles from './Project.module.css';

/**
 * Ouverture d'une page projet : le visuel Flow en plein écran, le titre posé
 * dessus. Le visuel porte le nom de transition `project-visual` : la vignette
 * cliquée sur /projects grandit jusqu'à lui (voir PageTransition).
 */
export default function ProjectHero({ project }) {
    const visual = project.showcase || project.cover;
    const focus = project.showcase?.focus ?? 0.5;

    return (
        <section className={styles.hero}>
            {visual && (
                <div className={styles.heroVisual} data-morph-hero style={{ viewTransitionName: 'project-visual' }}>
                    {visual.type === 'video' ? (
                        <video className={styles.heroMedia} autoPlay loop muted playsInline poster={visual.poster || undefined} aria-label={visual.alt}>
                            <source src={visual.src} type="video/mp4" />
                        </video>
                    ) : (
                        <Image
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
