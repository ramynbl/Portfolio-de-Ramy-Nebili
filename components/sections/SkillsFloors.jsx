'use client';

import { createElement, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { getIcon } from '@/lib/icons';
import styles from './SkillsFloors.module.css';

gsap.registerPlugin(ScrollTrigger, useGSAP);

// L'icône vient d'une table fixe (lib/icons.js) : createElement évite de la déclarer comme composant.
function Icon({ name, icon }) {
    const cmp = getIcon(icon);
    return cmp ? createElement(cmp) : <span className={styles.initial}>{name[0]}</span>;
}

function Floor({ index, title, text, proof, children }) {
    return (
        <li className={styles.floor} data-floor>
            <div className={styles.intro} data-intro>
                <span className={styles.num} aria-hidden="true">
                    {String(index + 1).padStart(2, '0')}
                </span>
                <h3 className={styles.title}>{title}</h3>
                <div className={styles.about}>
                    <p className={styles.text}>{text}</p>
                    {proof && <p className={styles.proof}>Mis en pratique sur {proof}</p>}
                </div>
            </div>
            <div className={styles.window}>
                <ul className={styles.row} data-row>
                    {children}
                </ul>
            </div>
        </li>
    );
}

/**
 * Compétences de la home, en étages. Sur ordinateur, la section se fige :
 * le grand titre ouvre avec le premier paquet de cartes, puis s'en va ;
 * les cartes d'une catégorie arrivent en paquet, se distribuent en rangée,
 * glissent à l'horizontale, puis l'étage monte et le suivant arrive par en
 * dessous. Tout suit la position de la page. Au trackpad, un geste horizontal
 * fait aussi glisser la rangée : il déplace cette même position, sans sortir
 * de l'étage, donc les deux gestes ne peuvent pas se contredire.
 * À l'arrivée, la section monte comme un rideau sur le dernier projet.
 * Sur mobile et en mouvement réduit : rangées l'une sous l'autre, à glisser.
 *
 * L'ancien carrousel (Skills.jsx) reste en place : pour y revenir,
 * il suffit de changer l'import dans app/page.js.
 *
 * @param {object[]} props.domains { id, title, text, proof?, items[{ name, icon, color, desc, training? }] }
 */
export default function SkillsFloors({ domains }) {
    const sectionRef = useRef(null);

    useGSAP(
        () => {
            const mm = gsap.matchMedia();

            mm.add('(min-width: 900px) and (prefers-reduced-motion: no-preference)', () => {
                const section = sectionRef.current;
                const floors = gsap.utils.toArray('[data-floor]');
                const rows = floors.map((floor) => floor.querySelector('[data-row]'));
                const vh = window.innerHeight;

                // Rideau : la vitrine lit --curtain (ProjectsShowcase.module.css).
                const showcase = document.getElementById('projects');
                if (showcase) {
                    ScrollTrigger.create({
                        trigger: section,
                        start: 'top bottom',
                        end: 'top top',
                        refreshPriority: -2,
                        onUpdate: (self) => showcase.style.setProperty('--curtain', self.progress.toFixed(4)),
                    });
                }

                // Le grand titre sort de sa ligne pendant que le rideau monte.
                const heading = section.querySelector('[data-heading]');
                gsap.fromTo(
                    heading.querySelector('[data-heading-line]'),
                    { yPercent: 110 },
                    {
                        yPercent: 0,
                        ease: 'power2.out',
                        scrollTrigger: {
                            trigger: section,
                            start: 'top 65%',
                            end: 'top 5%',
                            scrub: 0.4,
                            refreshPriority: -2,
                        },
                    }
                );

                const overflow = (row) => Math.max(0, row.scrollWidth - row.parentElement.clientWidth);
                const leans = rows.map((row) => gsap.quickTo(row, 'skewX', { duration: 0.5, ease: 'power3.out' }));
                const lean = (value) => leans.forEach((to) => to(value));

                // Durées de la timeline en pixels de scroll.
                const tl = gsap.timeline({ defaults: { ease: 'none' } });

                const SLIDE = 0.4; // pixels de scroll par pixel de rangée
                const OPEN = vh * 0.45; // le titre d'ouverture s'en va
                const ENTER = vh * 0.28; // un étage remplace le précédent
                const CARD = vh * 0.26; // trajet d'une carte, du paquet à sa place
                const SPREAD = vh * 0.4; // écart entre le départ de la première et de la dernière carte
                const ranges = []; // portion de scroll de chaque étage, pour le geste horizontal

                floors.forEach((floor, i) => {
                    const row = rows[i];
                    const cards = gsap.utils.toArray(row.children);
                    const from = tl.duration();
                    let placed;

                    if (i === 0) {
                        // Ouverture : le titre part vers le haut, le paquet monte à sa place.
                        placed = OPEN;
                        tl.to(heading, { y: -vh * 0.6, duration: OPEN, ease: 'power1.in' }, 0);
                        tl.fromTo(row, { y: vh * 0.12 }, { y: 0, duration: OPEN, ease: 'power1.inOut' }, 0);
                        tl.fromTo(
                            floor.querySelector('[data-intro]'),
                            { autoAlpha: 0, y: vh * 0.12 },
                            { autoAlpha: 1, y: 0, duration: OPEN * 0.5, ease: 'power1.out' },
                            OPEN * 0.5
                        );
                    } else {
                        placed = from + ENTER;
                        tl.to(floors[i - 1], { yPercent: -100, duration: ENTER, ease: 'power1.inOut' }, from);
                        tl.fromTo(floor, { yPercent: 100 }, { yPercent: 0, duration: ENTER, ease: 'power1.inOut' }, from);
                    }

                    // Le paquet : toutes les cartes sur la première, un peu en éventail. Il se distribue
                    // une fois l'étage en place. Les cartes hors écran partent avec la dernière visible.
                    const visible = Math.max(
                        2,
                        cards.filter((card) => card.offsetLeft < row.parentElement.clientWidth).length
                    );
                    tl.fromTo(
                        cards,
                        {
                            x: (n, card) => cards[0].offsetLeft - card.offsetLeft + n * 5,
                            rotate: (n) => ((n % 5) - 2) * 3,
                        },
                        {
                            x: 0,
                            rotate: 0,
                            duration: CARD,
                            stagger: (n) => (Math.min(n, visible - 1) / (visible - 1)) * SPREAD,
                            ease: 'power1.inOut',
                            immediateRender: true,
                        },
                        placed
                    );
                    const dealt = tl.duration();

                    // La rangée avance de 2,5 px par pixel de scroll.
                    if (overflow(row) > 0) {
                        tl.to(row, { x: () => -overflow(row), duration: overflow(row) * SLIDE });
                    }
                    ranges.push({ mid: i === 0 ? 0 : (from + placed) / 2, start: placed, dealt, end: tl.duration() });
                    // Un temps pour lire la dernière carte.
                    tl.to({}, { duration: vh * 0.08 });
                });

                const pin = ScrollTrigger.create({
                    animation: tl,
                    trigger: section,
                    start: 'top top',
                    end: `+=${Math.round(tl.duration())}`,
                    pin: true,
                    scrub: 0.6,
                    anticipatePin: 1,
                    invalidateOnRefresh: true,
                    // Calculé après la vitrine (-1), placée au-dessus : sinon son épinglage n'est pas compté.
                    refreshPriority: -2,
                    onUpdate: (self) => lean(gsap.utils.clamp(-5, 5, self.getVelocity() / -450)),
                    onScrubComplete: () => lean(0),
                });

                /*
                 * Geste horizontal (trackpad, ou molette avec Maj). L'axe est choisi au début du
                 * geste ; il change en cours de route seulement si l'autre axe domine nettement.
                 */
                let axis = null;
                let last = 0;
                let against = 0;
                let exact = 0; // position non arrondie : un geste très lent ne se perd pas dans les arrondis
                const onWheel = (e) => {
                    // Bords compris (isActive les exclut) : on y arrive par le lien du menu.
                    const pinned = window.scrollY >= pin.start - 1 && window.scrollY <= pin.end + 1;
                    if (!pinned || e.ctrlKey) return;
                    const now = performance.now();
                    const ax = Math.abs(e.deltaX);
                    const ay = Math.abs(e.deltaY);
                    const main = ax > ay ? 'x' : 'y';
                    if (!axis || now - last > 150) {
                        axis = main;
                        against = 0;
                    } else if (main !== axis && Math.max(ax, ay) > 2 * Math.min(ax, ay)) {
                        against += 1;
                        if (against >= 3) {
                            axis = main;
                            against = 0;
                        }
                    } else {
                        against = 0;
                    }
                    last = now;
                    if (axis === 'y') {
                        // Vertical : le défilement de la page s'en charge (ProjectsShowcase.jsx).
                        if (main === 'x') e.preventDefault();
                        return;
                    }
                    e.preventDefault(); // pas de retour arrière du navigateur
                    e.stopPropagation();
                    const unit = e.deltaMode === 1 ? 16 : 1;
                    if (Math.abs(window.scrollY - exact) > 1) exact = window.scrollY;
                    const y = exact - pin.start;
                    const range = ranges.findLast((r) => r.mid <= y) || ranges[0];
                    // Pendant la distribution, le geste avance au rythme de la page, puis à celui de la rangée.
                    const next = y + e.deltaX * unit * (y < range.dealt ? 1 : SLIDE);
                    // Borné à l'étage en cours : on ne change de catégorie qu'en vertical.
                    const bounded = gsap.utils.clamp(Math.min(range.start, y), Math.max(range.end, y), next);
                    exact = pin.start + bounded;
                    window.scrollTo(0, exact);
                };
                section.addEventListener('wheel', onWheel, { passive: false });

                return () => {
                    section.removeEventListener('wheel', onWheel);
                    showcase?.style.removeProperty('--curtain');
                };
            });

            return () => mm.revert();
        },
        { scope: sectionRef }
    );

    return (
        <section id="skills" className={styles.section} ref={sectionRef} aria-labelledby="skills-title">
            <h2 id="skills-title" className={styles.heading} data-heading>
                <span className={styles.headingLine} data-heading-line>
                    Ce que je sais faire
                </span>
            </h2>

            <ol className={styles.floors}>
                {domains.map((domain, i) => (
                    <Floor key={domain.id} index={i} title={domain.title} text={domain.text} proof={domain.proof}>
                        {domain.items.map((item, n) => (
                            // GSAP anime le li, le survol anime la carte : pas de conflit de transform.
                            <li key={item.name} className={styles.slot} style={{ zIndex: domain.items.length - n }}>
                                <div className={styles.card} style={{ '--card-color': item.color }}>
                                    <span className={styles.glow} aria-hidden="true" />
                                    <span className={styles.icon} aria-hidden="true">
                                        <Icon name={item.name} icon={item.icon} />
                                    </span>
                                    <span className={styles.cardBody}>
                                        <span className={styles.cardName}>{item.name}</span>
                                        <span className={styles.cardDesc}>{item.desc}</span>
                                        {item.training && <span className={styles.badge}>En formation</span>}
                                    </span>
                                </div>
                            </li>
                        ))}
                    </Floor>
                ))}
            </ol>
        </section>
    );
}
