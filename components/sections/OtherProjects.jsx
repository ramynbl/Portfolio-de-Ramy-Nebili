import Link from 'next/link';
import Image from 'next/image';
import { FaArrowRight } from 'react-icons/fa';
import styles from './OtherProjects.module.css';

/**
 * Autres projets, sous la vitrine de la home : des bandes en accordéon.
 * La bande survolée (ou focalisée) s'ouvre avec son image, les autres restent en retrait ;
 * sans survol, la première est ouverte. La dernière bande mène à tous les projets.
 * Sur téléphone, les bandes deviennent des fiches empilées.
 */
const thumbOf = (p) => p.showcase?.src || p.thumbnail?.src || (p.cover?.type === 'image' ? p.cover.src : null);

export default function OtherProjects({ projects }) {
    if (!projects?.length) return null;

    return (
        <section className={styles.section} aria-labelledby="autres-projets-titre">
            <h2 id="autres-projets-titre" className={styles.title}>Autres projets</h2>

            <ul className={styles.strips}>
                {projects.map((project) => {
                    const src = thumbOf(project);
                    return (
                        <li key={project.slug} className={styles.strip}>
                            <Link href={`/projects/${project.slug}`} className={styles.link}>
                                {src && (
                                    <Image src={src} alt="" fill sizes="(max-width: 768px) 100vw, 60vw" className={styles.img} />
                                )}
                                <span className={styles.closedName} aria-hidden="true">{project.title}</span>
                                <span className={styles.info}>
                                    <span className={styles.name}>{project.title}</span>
                                    {project.tagline && <span className={styles.tagline}>{project.tagline}</span>}
                                    <span className={styles.meta}>{project.category} · {project.year}</span>
                                </span>
                            </Link>
                        </li>
                    );
                })}
                <li className={`${styles.strip} ${styles.allStrip}`}>
                    <Link href="/projects" className={styles.all}>
                        Tous les projets <FaArrowRight aria-hidden="true" />
                    </Link>
                </li>
            </ul>
        </section>
    );
}
