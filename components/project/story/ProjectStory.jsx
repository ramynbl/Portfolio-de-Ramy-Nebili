'use client';

import { motion, useReducedMotion } from 'framer-motion';
import DeviceFrame from '../DeviceFrame';
import ProjectVideos from '../ProjectVideos';
import ProjectProcess from '../ProjectProcess';
import ProjectOutcome from '../ProjectOutcome';
import ProjectArt from '../ProjectArt';
import Reveal from '../Reveal';
import RichText from '../../ui/RichText';
import styles from './ProjectStory.module.css';

const EASE = [0.22, 1, 0.36, 1];

/* Capture d'écran dans un iPhone dessiné en CSS (390 × 830). */
function Phone({ src, alt, className }) {
    return (
        <div className={className}>
            <DeviceFrame type="iphone">
                {/* eslint-disable-next-line @next/next/no-img-element -- capture dans un écran mis à l'échelle */}
                <img src={src} alt={alt} className={styles.shot} loading="lazy" />
            </DeviceFrame>
        </div>
    );
}

/* Une fonction prévue, dessinée en esquisse dans un écran de téléphone. */
function Sketch({ kind, data }) {
    if (kind === 'streak') {
        return (
            <div className={styles.skStreak}>
                <span className={styles.skBig}>{data.big}</span>
                <span className={styles.skSmall}>{data.small}</span>
                <span className={styles.skWeek}>
                    {['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((d, i) => (
                        <span key={i} className={i < 5 ? styles.skOn : ''}>{d}</span>
                    ))}
                </span>
            </div>
        );
    }
    if (kind === 'badges') {
        return (
            <div className={styles.skBadges}>
                {Array.from({ length: 6 }, (_, i) => (
                    <span key={i} className={i < 2 ? styles.skOn : ''}>
                        {/* eslint-disable-next-line @next/next/no-img-element -- icône du jeu */}
                        <img src={data.icon} alt="" />
                    </span>
                ))}
            </div>
        );
    }
    if (kind === 'duel') {
        return (
            <div className={styles.skDuel}>
                <span className={styles.skSmall}>{data.small}</span>
                <span className={styles.skVs}>
                    {/* eslint-disable-next-line @next/next/no-img-element -- mascotte du jeu */}
                    <img src={data.icon} alt="" />
                    <b>VS</b>
                    {/* eslint-disable-next-line @next/next/no-img-element -- mascotte du jeu */}
                    <img src={data.icon} alt="" />
                </span>
                <span className={styles.skRows}>
                    <span /><span /><span />
                </span>
            </div>
        );
    }
    return (
        <div className={styles.skWiki}>
            <span className={styles.skW}>W</span>
            <span className={styles.skRows}>
                <span /><span /><span /><span />
            </span>
            <span className={styles.skCard}>{data.small}</span>
        </div>
    );
}

/* La suite : les fonctions conçues mais pas codées, en écrans esquissés qui s'encrent au survol. */
function Ghosts({ data }) {
    const reduce = useReducedMotion();
    return (
        <section className={`container ${styles.ghosts}`} aria-labelledby="suite-titre">
            <div className={styles.ghostsHead}>
                <Reveal>
                    <h2 id="suite-titre" className={styles.heading}>{data.title}</h2>
                </Reveal>
                <Reveal delay={0.08}>
                    <RichText text={data.body} className={styles.body} />
                </Reveal>
            </div>
            <ul className={styles.ghostList}>
                {data.items.map((item, i) => (
                    <motion.li
                        key={item.title}
                        className={styles.ghost}
                        initial={reduce ? false : { opacity: 0, y: 40 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.3 }}
                        transition={{ duration: 0.6, ease: EASE, delay: i * 0.08 }}
                    >
                        <div className={styles.ghostPhone} aria-hidden="true">
                            <Sketch kind={item.kind} data={item} />
                        </div>
                        <h3 className={styles.ghostTitle}>{item.title}</h3>
                        <p className={styles.ghostText}>{item.text}</p>
                    </motion.li>
                ))}
            </ul>
        </section>
    );
}

/**
 * Récit de Wiki.Learn, sur le modèle de la page Focus Defence : le jeu jouable,
 * les étapes à onglets (avec des visuels de jeu mobile), la DA, la suite prévue,
 * puis les difficultés et le résultat.
 */
export default function ProjectStory({ project }) {
    const s = project.story;
    return (
        <div className={styles.story} style={{ '--story-accent': project.theme?.accent || 'var(--brand)' }}>
            {project.live && (
                <ProjectVideos
                    url={project.links?.live}
                    title={project.title}
                    mobileShot={project.live.mobileShot}
                    shots={project.live.shots}
                    posters={project.live.posters}
                    devices={project.live.devices}
                    note={project.live.note}
                    sound={project.live.sound}
                />
            )}
            {project.process?.length > 0 && <ProjectProcess steps={project.process} title={project.title} heading={s.processHeading} />}
            {(project.art || s.art) && <ProjectArt data={project.art || s.art} />}
            {s.roadmap && <Ghosts data={s.roadmap} />}
            <ProjectOutcome challenges={project.challenges} result={project.result} />
        </div>
    );
}
