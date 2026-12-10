'use client';

import { useRef } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import DeviceMockup from '../ui/DeviceMockup';
import styles from './ProjectsSection.module.css';

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** Un projet : texte à gauche, appareils à droite. */
function Project({ project, index }) {
    const { links = {} } = project;
    return (
        <article className={styles.project} data-project>
            <div className={styles.text} data-text>
                <h3 className={styles.title}>{project.title}</h3>
                <p className={styles.meta}>
                    {project.category} · {project.year}
                </p>
                <p className={styles.tagline}>{project.tagline}</p>
                <p className={styles.role}>
                    <span className={styles.roleLabel}>Mon rôle</span> {project.role}
                </p>

                <div className={styles.links}>
                    <Link href={`/projects/${project.slug}`} className={`${styles.btn} ${styles.btnPrimary}`}>
                        Voir le projet
                    </Link>
                    {links.live ? (
                        <a href={links.live} target="_blank" rel="noopener noreferrer" className={`${styles.btn} ${styles.btnSecondary}`}>
                            Voir le site
                        </a>
                    ) : links.github ? (
                        <a href={links.github} target="_blank" rel="noopener noreferrer" className={`${styles.btn} ${styles.btnSecondary}`}>
                            Voir le code
                        </a>
                    ) : null}
                </div>
            </div>

            <div className={styles.visual} data-visual>
                <DeviceMockup
                    cover={project.cover}
                    mobile={project.coverMobile}
                    device={project.device}
                    eager={index === 0}
                />
            </div>
        </article>
    );
}

/**
 * Projets en grand, un écran chacun. Sur ordinateur, chaque projet se fige :
 * les appareils partent du centre de l'écran, petits, puis grandissent en
 * glissant vers la droite pendant que le texte entre à gauche.
 * Sur mobile, pas d'épinglage ; en mouvement réduit, tout est affiché.
 *
 * @param {boolean} props.withHeading affiche le titre « Projets » (home)
 */
export default function ProjectsSection({ projects, withHeading = false }) {
    const sectionRef = useRef(null);

    useGSAP(
        () => {
            const mm = gsap.matchMedia();

            mm.add('(min-width: 900px) and (prefers-reduced-motion: no-preference)', () => {
                gsap.utils.toArray('[data-project]').forEach((project) => {
                    const visual = project.querySelector('[data-visual]');
                    const text = project.querySelector('[data-text]');
                    const phone = project.querySelector('[data-phone]');

                    // Décalage qui ramène le centre du visuel au centre de l'écran.
                    // offsetLeft ignore les transformations déjà appliquées.
                    const toCenter = () =>
                        window.innerWidth / 2 - (visual.offsetLeft + visual.offsetWidth / 2);

                    const tl = gsap.timeline({
                        defaults: { ease: 'none' },
                        scrollTrigger: {
                            trigger: project,
                            start: 'top top',
                            end: '+=110%',
                            pin: true,
                            scrub: 0.6,
                            anticipatePin: 1,
                            invalidateOnRefresh: true,
                        },
                    });

                    tl.fromTo(
                        visual,
                        { x: toCenter, scale: 0.62 },
                        { x: 0, scale: 1, duration: 1, ease: 'power2.inOut' }
                    ).fromTo(
                        text,
                        { opacity: 0, x: -48 },
                        { opacity: 1, x: 0, duration: 0.6, ease: 'power3.out' },
                        0.45
                    );

                    if (phone) {
                        tl.fromTo(
                            phone,
                            { yPercent: 40, opacity: 0 },
                            { yPercent: 0, opacity: 1, duration: 0.5, ease: 'power3.out' },
                            0.55
                        );
                    }

                    // Petit temps de lecture avant de passer au projet suivant.
                    tl.to({}, { duration: 0.35 });
                });
            });

            return () => mm.revert();
        },
        { scope: sectionRef }
    );

    return (
        <section ref={sectionRef} className={styles.section} aria-labelledby={withHeading ? 'projects-title' : undefined} aria-label={withHeading ? undefined : 'Projets'}>
            {withHeading && (
                <header className={styles.head}>
                    <h2 id="projects-title" className={styles.heading}>Projets</h2>
                    <Link href="/projects" className={styles.all}>
                        Tous les projets <span aria-hidden="true">→</span>
                    </Link>
                </header>
            )}

            {projects.map((project, index) => (
                <Project key={project.slug} project={project} index={index} />
            ))}
        </section>
    );
}
