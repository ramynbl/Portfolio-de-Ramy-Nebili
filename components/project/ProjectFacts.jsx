import { FiArrowUpRight } from 'react-icons/fi';
import { FaGithub } from 'react-icons/fa';
import Credits from './Credits';
import MarkedSummary from './MarkedSummary';
import Reveal from './Reveal';
import styles from './Project.module.css';

/** Repères du projet (cadre, année, rôle, outils), liens et résumé. */
export default function ProjectFacts({ project }) {
    const facts = [
        { label: 'Cadre', value: project.client ? `${project.category}, ${project.client}` : project.category },
        project.year && { label: 'Année', value: project.year },
        project.duration && { label: 'Durée', value: project.duration },
        project.role && { label: 'Mon rôle', value: project.role },
        project.team && { label: 'Équipe', value: project.team },
        project.tools?.length && { label: 'Outils', value: project.tools.join(', ') },
    ].filter(Boolean);
    const { live, github } = project.links || {};

    return (
        <section className={`container ${styles.facts}`} aria-label="Repères du projet">
            <Reveal>
                <dl className={styles.factList}>
                    {facts.map((f) => (
                        <div key={f.label} className={styles.fact}>
                            <dt>{f.label}</dt>
                            <dd>{f.value}</dd>
                        </div>
                    ))}
                </dl>
            </Reveal>

            <div className={styles.intro}>
                <Reveal delay={0.08}>
                    <MarkedSummary text={project.summary} />
                </Reveal>
                {(live || github || project.story?.team) && (
                    <Reveal delay={0.16} className={styles.links}>
                        {live && (
                            <a href={live} target="_blank" rel="noopener noreferrer" className={`${styles.cta} ${styles.ctaPrimary}`}>
                                Voir le site <FiArrowUpRight aria-hidden="true" />
                            </a>
                        )}
                        {github && (
                            <a href={github} target="_blank" rel="noopener noreferrer" className={styles.cta}>
                                <FaGithub aria-hidden="true" /> Code source
                            </a>
                        )}
                        {project.story?.team && <Credits team={project.story.team} className={styles.cta} />}
                    </Reveal>
                )}
            </div>
        </section>
    );
}
