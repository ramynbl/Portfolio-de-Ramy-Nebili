'use client';

import { useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { FiArrowRight } from 'react-icons/fi';
import styles from './Contact.module.css';

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * Final de la home : le hero inversé. L'aplat de marque arrive en colonne à
 * droite, comme dans le hero, puis s'étale sur tout l'écran pendant que la
 * section monte. Le texte noir apparaît avec lui. Le formulaire vit sur
 * /contact, chaque lien ouvre la bonne entrée.
 * Sans épinglage ; en mouvement réduit, l'aplat est déjà en place.
 *
 * `data-on-brand` prévient la barre latérale qu'elle passe sur l'aplat.
 *
 * @param {object} props.contact { title, availability, links[{ label, detail, href }] }
 */
export default function Contact({ contact, photo, name }) {
    const sectionRef = useRef(null);

    useGSAP(
        () => {
            const mm = gsap.matchMedia();

            mm.add(
                {
                    desktop: '(min-width: 900px) and (prefers-reduced-motion: no-preference)',
                    mobile: '(max-width: 899px) and (prefers-reduced-motion: no-preference)',
                },
                ({ conditions }) => {
                    const from = conditions.desktop ? 'inset(0% 0% 0% 63%)' : 'inset(0% 0% 0% 12%)';
                    const tl = gsap.timeline({
                        defaults: { ease: 'none' },
                        scrollTrigger: {
                            trigger: sectionRef.current,
                            start: 'top bottom',
                            // L'aplat est complet quand il atteint la barre latérale (voir HeaderClient).
                            end: 'top 36%',
                            scrub: 0.4,
                            // Mesuré après la vitrine (-1) et les Compétences (-2), épinglées au-dessus.
                            refreshPriority: -3,
                        },
                    });
                    tl.fromTo(
                        '[data-panel]',
                        { clipPath: from },
                        { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.6, ease: 'power2.inOut' },
                        0.4
                    );
                    tl.fromTo('[data-photo]', { yPercent: 14 }, { yPercent: 0, duration: 1 }, 0);
                }
            );

            return () => mm.revert();
        },
        { scope: sectionRef }
    );

    return (
        <section
            id="contact"
            ref={sectionRef}
            className={styles.section}
            aria-labelledby="contact-title"
            data-on-brand
        >
            <div className={styles.panel} data-panel>
                <div className={styles.inner}>
                    <div className={styles.content}>
                        <h2 id="contact-title" className={styles.title}>{contact.title}</h2>
                        <p className={styles.availability}>{contact.availability}</p>

                        <ul className={styles.links}>
                            {contact.links.map((link) => (
                                <li key={link.href}>
                                    <Link href={link.href} className={styles.link}>
                                        <span className={styles.linkText}>
                                            <span className={styles.label}>{link.label}</span>
                                            <span className={styles.detail}>{link.detail}</span>
                                        </span>
                                        <FiArrowRight className={styles.arrow} aria-hidden="true" />
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className={styles.visual}>
                        <div className={styles.photoWrap} data-photo>
                            <Image
                                src={photo}
                                alt={`Portrait de ${name}`}
                                fill
                                sizes="(max-width: 899px) 80vw, 44vw"
                                className={styles.photo}
                            />
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
