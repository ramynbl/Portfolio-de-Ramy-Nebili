'use client';

import { useId, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { FiPlus } from 'react-icons/fi';
import styles from './CareerPlan.module.css';

gsap.registerPlugin(ScrollTrigger, useGSAP);

// Bornes de l'axe, en années.
const START = 2013.5;
const END = 2029;
const TICKS = [2013, 2016, 2018, 2021, 2024, 2026, 2028];

const at = (value) => ((value - START) / (END - START)) * 100;

/**
 * Parcours en planning de projet : une ligne par étape, une barre sur l'axe
 * des années, un repère « aujourd'hui ». Les barres se remplissent avec le
 * scroll, dans l'ordre du temps. Chaque ligne est un bouton qui ouvre son
 * détail ; plusieurs lignes peuvent rester ouvertes, pour que la page ne
 * saute pas sous le curseur. Sans épinglage.
 * En mouvement réduit ou sans JavaScript, les barres sont déjà remplies.
 *
 * @param {object[]} props.steps { from, to|null, period, title, org, kind, text, lesson? }
 * @param {number} props.today Année décimale (2026.94).
 */
export default function CareerPlan({ steps, today }) {
    const rootRef = useRef(null);
    const id = useId();
    const [open, setOpen] = useState(() => new Set([steps.length - 1]));

    const toggle = (i) =>
        setOpen((current) => {
            const next = new Set(current);
            if (!next.delete(i)) next.add(i);
            return next;
        });

    useGSAP(
        () => {
            const mm = gsap.matchMedia();
            mm.add('(prefers-reduced-motion: no-preference)', () => {
                const tl = gsap.timeline({
                    defaults: { ease: 'none' },
                    scrollTrigger: {
                        trigger: rootRef.current,
                        start: 'top 75%',
                        end: 'top 10%',
                        scrub: 0.5,
                    },
                });
                // La position dans l'animation est l'année elle-même.
                gsap.utils.toArray('[data-bar]').forEach((bar) => {
                    const from = Number(bar.dataset.from);
                    tl.fromTo(
                        bar,
                        { clipPath: 'inset(0% 100% 0% 0%)' },
                        { clipPath: 'inset(0% 0% 0% 0%)', duration: Number(bar.dataset.to) - from },
                        from - START
                    );
                });
            });
            return () => mm.revert();
        },
        { scope: rootRef }
    );

    return (
        <div ref={rootRef} className={styles.plan} style={{ '--today': `${at(today)}%` }}>
            <ul className={styles.legend} aria-label="Légende">
                <li><span className={styles.keyExperience} aria-hidden="true" /> Expérience</li>
                <li><span className={styles.keyFormation} aria-hidden="true" /> Formation</li>
                <li><span className={styles.keyNext} aria-hidden="true" /> À venir</li>
            </ul>

            <div className={styles.chart}>
                <div className={styles.axis} aria-hidden="true">
                    {TICKS.map((year) => (
                        <span key={year} className={styles.tick} style={{ left: `${at(year + 0.5)}%` }}>
                            {/* L'étiquette « aujourd'hui » prend la place de l'année voisine. */}
                            {Math.abs(year + 0.5 - today) > 1 && year}
                        </span>
                    ))}
                    <span className={styles.today}><span>Aujourd&apos;hui</span></span>
                </div>

                <ol className={styles.rows}>
                    {steps.map((step, i) => {
                        const isOpen = open.has(i);
                        const to = step.to ?? today;
                        // Part restante : seulement pour une étape dont la fin est connue.
                        const done = Math.min(1, Math.max(0, (today - step.from) / (to - step.from)));
                        return (
                            <li key={`${step.period}-${step.title}`} className={styles.row}>
                                <h3 className={styles.heading}>
                                    <button
                                        type="button"
                                        className={styles.button}
                                        aria-expanded={isOpen}
                                        aria-controls={`${id}-${i}`}
                                        onClick={() => toggle(i)}
                                    >
                                        <span className={styles.label}>
                                            <span className={styles.title}>{step.title}</span>
                                            <span className={styles.org}>{step.org}</span>
                                            <span className={styles.period}>{step.period}</span>
                                        </span>
                                        <span className={styles.track} aria-hidden="true">
                                            <span
                                                className={`${styles.bar} ${styles[step.kind]}`}
                                                style={{
                                                    left: `${at(step.from)}%`,
                                                    width: `${at(to) - at(step.from)}%`,
                                                    '--done': `${done * 100}%`,
                                                }}
                                                data-bar
                                                data-from={step.from}
                                                data-to={to}
                                            />
                                        </span>
                                        <FiPlus className={styles.icon} aria-hidden="true" />
                                    </button>
                                </h3>
                                <div id={`${id}-${i}`} className={styles.panel} data-open={isOpen} inert={!isOpen}>
                                    <div className={styles.panelInner}>
                                        <div className={styles.detail}>
                                            <p>{step.text}</p>
                                            {step.lesson && (
                                                <p className={styles.lesson}>
                                                    <span>Ce que j&apos;en garde</span> {step.lesson}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </li>
                        );
                    })}
                </ol>
            </div>
        </div>
    );
}
