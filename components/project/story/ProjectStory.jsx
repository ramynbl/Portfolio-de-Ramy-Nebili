'use client';

import { motion, useReducedMotion } from 'framer-motion';
import DeviceFrame from '../DeviceFrame';
import ProjectVideos from '../ProjectVideos';
import ProjectProcess from '../ProjectProcess';
import ProjectOutcome from '../ProjectOutcome';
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

/* La DA : trois univers en éventail, sur un aplat beige papier repris du jeu. */
function Art({ data }) {
    const reduce = useReducedMotion();
    return (
        <section className={styles.art} aria-labelledby="da-titre">
            <div className={`container ${styles.artInner}`}>
                <div className={styles.artText}>
                    <Reveal>
                        <h2 id="da-titre" className={styles.heading}>{data.title}</h2>
                    </Reveal>
                    <Reveal delay={0.08}>
                        <RichText text={data.body} className={styles.body} />
                    </Reveal>
                    <ul className={styles.swatches} aria-label="Palette du jeu">
                        {data.palette.map((c) => (
                            <li key={c.hex} style={{ '--c': c.hex }}>
                                <span className={styles.swatch} aria-hidden="true" />
                                {c.name}
                            </li>
                        ))}
                    </ul>
                </div>
                <motion.div
                    className={styles.fan}
                    initial={reduce ? 'open' : 'closed'}
                    whileInView="open"
                    whileHover={reduce ? undefined : 'wide'}
                    viewport={{ once: true, amount: 0.4 }}
                >
                    {data.phones.map((p, i) => {
                        const side = i - 1;
                        return (
                            <motion.div
                                key={p.src}
                                className={styles.fanPhone}
                                style={{ zIndex: side === 0 ? 2 : 1 }}
                                variants={{
                                    closed: { x: 0, rotate: 0, y: 40, opacity: 0 },
                                    open: { x: `${side * 52}%`, rotate: side * 9, y: Math.abs(side) * 24, opacity: 1 },
                                    wide: { x: `${side * 68}%`, rotate: side * 13, y: Math.abs(side) * 34, opacity: 1 },
                                }}
                                transition={{ type: 'spring', stiffness: 140, damping: 18, delay: reduce ? 0 : Math.abs(side) * 0.12 }}
                            >
                                <Phone src={p.src} alt={p.alt} />
                                <span className={styles.fanLabel}>{p.label}</span>
                            </motion.div>
                        );
                    })}
                    <motion.img
                        src={data.mascot}
                        alt=""
                        aria-hidden="true"
                        className={styles.mascot}
                        animate={reduce ? undefined : { y: [0, -14, 0], rotate: [-4, 4, -4] }}
                        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                    />
                </motion.div>
            </div>
        </section>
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
                    devices={project.live.devices}
                    note={project.live.note}
                />
            )}
            {project.process?.length > 0 && <ProjectProcess steps={project.process} title={project.title} heading={s.processHeading} />}
            {s.art && <Art data={s.art} />}
            {s.roadmap && <Ghosts data={s.roadmap} />}
            <ProjectOutcome challenges={project.challenges} result={project.result} />
        </div>
    );
}
