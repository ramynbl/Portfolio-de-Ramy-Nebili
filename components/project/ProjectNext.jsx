import Image from 'next/image';
import Link from 'next/link';
import { FiArrowRight } from 'react-icons/fi';
import styles from './Project.module.css';

/** Fin de page : grand lien vers le projet suivant, avec son visuel. */
export default function ProjectNext({ project }) {
    if (!project) return null;
    const visual = project.showcase || project.cover;
    const focus = project.showcase?.focus ?? 0.5;

    return (
        <section className={`container ${styles.next}`}>
            <Link href={`/projects/${project.slug}`} className={styles.nextLink} data-morph>
                <div className={styles.nextVisual} data-morph-source>
                    {visual?.type !== 'video' && visual && (
                        <Image
                            src={visual.src}
                            alt=""
                            fill
                            sizes="(max-width: 1200px) 92vw, 1160px"
                            className={styles.nextImage}
                            style={{ objectPosition: `${focus * 100}% 50%` }}
                        />
                    )}
                </div>
                <span className={styles.nextShade} aria-hidden="true" />
                <span className={styles.nextText}>
                    <span className={styles.nextLabel}>Projet suivant</span>
                    <span className={styles.nextTitle}>
                        {project.title} <FiArrowRight aria-hidden="true" className={styles.nextArrow} />
                    </span>
                </span>
            </Link>
        </section>
    );
}
