'use client';

import { motion, useReducedMotion } from 'framer-motion';
import DeviceFrame from './DeviceFrame';
import Reveal from './Reveal';
import RichText from '../ui/RichText';
import styles from './ProjectArt.module.css';

/**
 * La direction artistique d'un projet : titre, texte, palette, et trois
 * visuels en éventail sur un aplat aux couleurs du projet.
 *
 * data : {
 *   title, body (RichText),
 *   palette: [{ name, hex }],
 *   frame: 'phone' (captures dans un iPhone, par défaut) | 'card' (images paysage),
 *   items: [{ src, alt, label? }] (2 ou 3 ; « phones » accepté pour l'ancien format),
 *   mascot?: image qui flotte dans un coin,
 *   paper?, ink? : couleurs de l'aplat et du texte (beige papier et encre par défaut).
 * }
 */
export default function ProjectArt({ data }) {
    const reduce = useReducedMotion();
    const items = data.items || data.phones || [];
    const card = data.frame === 'card';
    const mid = (items.length - 1) / 2;

    return (
        <section
            className={styles.art}
            aria-labelledby="da-titre"
            style={{ ...(data.paper && { '--paper': data.paper }), ...(data.ink && { '--ink': data.ink }) }}
        >
            <div className={`container ${styles.inner}`}>
                <div>
                    <Reveal>
                        <h2 id="da-titre" className={styles.heading}>{data.title}</h2>
                    </Reveal>
                    <Reveal delay={0.08}>
                        <RichText text={data.body} className={styles.body} />
                    </Reveal>
                    <ul className={styles.swatches} aria-label="Palette du projet">
                        {data.palette.map((c) => (
                            <li key={c.hex} style={{ '--c': c.hex }}>
                                <span className={styles.swatch} aria-hidden="true" />
                                {c.name}
                            </li>
                        ))}
                    </ul>
                </div>
                <motion.div
                    className={`${styles.fan} ${card ? styles.fanCards : ''}`}
                    initial={reduce ? 'open' : 'closed'}
                    whileInView="open"
                    whileHover={reduce ? undefined : 'wide'}
                    viewport={{ once: true, amount: 0.4 }}
                >
                    {items.map((p, i) => {
                        const side = i - mid;
                        const spread = card ? 0.72 : 1;
                        return (
                            <motion.div
                                key={p.src}
                                className={card ? styles.card : styles.phone}
                                style={{ zIndex: side === 0 ? 2 : 1 }}
                                variants={{
                                    closed: { x: 0, rotate: 0, y: 40, opacity: 0 },
                                    open: { x: `${side * 52 * spread}%`, rotate: side * 9 * spread, y: Math.abs(side) * 24, opacity: 1 },
                                    wide: { x: `${side * 68 * spread}%`, rotate: side * 13 * spread, y: Math.abs(side) * 34, opacity: 1 },
                                }}
                                transition={{ type: 'spring', stiffness: 140, damping: 18, delay: reduce ? 0 : Math.abs(side) * 0.12 }}
                            >
                                {card ? (
                                    // eslint-disable-next-line @next/next/no-img-element -- visuel en éventail, taille fixée en CSS
                                    <img src={p.src} alt={p.alt} className={styles.cardImg} loading="lazy" />
                                ) : (
                                    <div className={styles.phoneFrame}>
                                        <DeviceFrame type="iphone">
                                            {/* eslint-disable-next-line @next/next/no-img-element -- capture dans un écran mis à l'échelle */}
                                            <img src={p.src} alt={p.alt} className={styles.shot} loading="lazy" />
                                        </DeviceFrame>
                                    </div>
                                )}
                                {p.label && <span className={styles.label}>{p.label}</span>}
                            </motion.div>
                        );
                    })}
                    {data.mascot && (
                        <motion.img
                            src={data.mascot}
                            alt=""
                            aria-hidden="true"
                            className={styles.mascot}
                            animate={reduce ? undefined : { y: [0, -14, 0], rotate: [-4, 4, -4] }}
                            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                        />
                    )}
                </motion.div>
            </div>
        </section>
    );
}
