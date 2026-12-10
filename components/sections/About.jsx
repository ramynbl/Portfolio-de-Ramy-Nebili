'use client';

import { useRef } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import styles from './About.module.css';

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** Découpe un segment en mots, en gardant les espaces entre eux. */
function Words({ text }) {
    return text.split(/(\s+)/).map((part, i) =>
        /^\s+$/.test(part) || part === '' ? (
            part
        ) : (
            <span key={i} className={styles.word} data-word>
                {part}
            </span>
        )
    );
}

/**
 * Manifeste « À propos » de la home. La section se fige pendant le scroll :
 * les mots s'allument un à un, les mots-clés reçoivent un aplat de la
 * couleur de marque, puis les repères du parcours entrent.
 * Sur mobile, pas d'épinglage ; en mouvement réduit, tout est affiché.
 *
 * @param {object} props.about { manifesto[{ text, mark? }], milestones[{ year, title, detail }] }
 */
export default function About({ about }) {
    const sectionRef = useRef(null);

    useGSAP(
        () => {
            const words = gsap.utils.toArray('[data-word]');
            const marks = gsap.utils.toArray('[data-mark]');
            const milestones = gsap.utils.toArray('[data-milestone]');

            const build = (scrollTrigger) => {
                const tl = gsap.timeline({ scrollTrigger, defaults: { ease: 'none' } });
                tl.fromTo(words, { opacity: 0.16 }, { opacity: 1, stagger: 0.08, duration: 0.3 });
                // Chaque aplat se dessine quand ses mots sont allumés.
                marks.forEach((mark) => {
                    const first = mark.querySelector('[data-word]');
                    const at = (words.indexOf(first) + 1) * 0.08;
                    tl.fromTo(
                        mark,
                        { '--mark': 0 },
                        { '--mark': 1, duration: 0.35, ease: 'power2.out' },
                        at
                    );
                });
                tl.fromTo(
                    milestones,
                    { opacity: 0, y: 24 },
                    { opacity: 1, y: 0, stagger: 0.12, duration: 0.4, ease: 'power3.out' },
                    // Juste après le dernier mot allumé.
                    (words.length - 1) * 0.08 + 0.3
                );
                return tl;
            };

            const mm = gsap.matchMedia();

            mm.add(
                {
                    desktop: '(min-width: 900px) and (prefers-reduced-motion: no-preference)',
                    mobile: '(max-width: 899px) and (prefers-reduced-motion: no-preference)',
                },
                ({ conditions }) => {
                    if (conditions.desktop) {
                        build({
                            trigger: sectionRef.current,
                            start: 'top top',
                            end: '+=150%',
                            pin: true,
                            scrub: 0.6,
                            anticipatePin: 1,
                        });
                    } else {
                        build({
                            trigger: sectionRef.current,
                            start: 'top 70%',
                            end: 'bottom 85%',
                            scrub: 0.6,
                        });
                    }
                }
            );

            return () => mm.revert();
        },
        { scope: sectionRef }
    );

    return (
        <section id="about" ref={sectionRef} className={styles.about} aria-labelledby="about-title">
            <div className={styles.inner}>
                <h2 id="about-title" className={styles.srOnly}>À propos</h2>

                <p className={styles.manifesto}>
                    {about.manifesto.map((segment, i) =>
                        segment.mark ? (
                            <span key={i} className={styles.mark} data-mark>
                                <Words text={segment.text} />
                            </span>
                        ) : (
                            <Words key={i} text={segment.text} />
                        )
                    )}
                </p>

                <div className={styles.footer}>
                    <ol className={styles.milestones}>
                        {about.milestones.map((m) => (
                            <li key={m.year} className={styles.milestone} data-milestone>
                                <span className={styles.year}>{m.year}</span>
                                <span className={styles.milestoneTitle}>{m.title}</span>
                                <span className={styles.milestoneDetail}>{m.detail}</span>
                            </li>
                        ))}
                    </ol>

                    <Link href="/about" className={styles.more}>
                        En savoir plus <span aria-hidden="true">→</span>
                    </Link>
                </div>
            </div>
        </section>
    );
}
