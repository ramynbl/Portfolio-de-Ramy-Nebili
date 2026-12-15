'use client';

import { useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import ProjectCard from './ProjectCard';
import ProjectFilters from './ProjectFilters';
import styles from './ProjectsPage.module.css';

const EASE = [0.22, 1, 0.36, 1];

// Les filtres n'apparaissent qu'à partir de ce nombre de projets (choix de Ramy, 15 déc.).
const FILTERS_FROM = 6;

/**
 * Taille des cartes (choix de Ramy, 15 déc.) : le premier projet en grand,
 * les autres sur deux colonnes. Tient quel que soit le nombre de projets.
 */
const sizeAt = (i) => (i === 0 ? 'wide' : 'standard');

/**
 * Page /projects : en-tête, filtres (à partir de 6 projets) et grille.
 */
export default function ProjectsPage({ projects }) {
    const reduce = useReducedMotion();
    const [filter, setFilter] = useState('all');

    const options = useMemo(() => {
        const counts = new Map();
        projects.forEach((p) => counts.set(p.category, (counts.get(p.category) || 0) + 1));
        return [
            { value: 'all', label: 'Tous', count: projects.length },
            ...[...counts].map(([label, count]) => ({ value: label, label, count })),
        ];
    }, [projects]);

    const visible = filter === 'all' ? projects : projects.filter((p) => p.category === filter);
    const showFilters = projects.length >= FILTERS_FROM && options.length > 2;

    const line = reduce
        ? { hidden: { opacity: 0, y: '0%' }, shown: { opacity: 1, y: '0%' } }
        : {
              hidden: { y: '105%' },
              shown: { y: '0%', transition: { duration: 1, ease: EASE } },
          };

    return (
        <div className={styles.wrap}>
            <motion.header className={styles.head} initial="hidden" animate="shown">
                <h1 className={styles.title}>
                    <span className={styles.mask}>
                        <motion.span className={styles.titleLine} variants={line}>
                            Projets
                        </motion.span>
                    </span>
                </h1>
                <motion.p
                    className={styles.intro}
                    variants={{
                        hidden: { opacity: 0, y: reduce ? 0 : 16 },
                        shown: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE, delay: 0.35 } },
                    }}
                >
                    Missions clients, produits et outils. Ce que j&apos;ai fait, projet par projet.
                </motion.p>
            </motion.header>

            {showFilters && (
                <div className={styles.filters}>
                    <ProjectFilters options={options} value={filter} onChange={setFilter} />
                </div>
            )}

            <ul className={styles.grid}>
                <AnimatePresence mode="popLayout" initial={false}>
                    {visible.map((project, i) => {
                        const size = sizeAt(i);
                        return (
                            <motion.li
                                key={project.slug}
                                layout={reduce ? false : 'position'}
                                className={`${styles.item} ${size === 'wide' ? styles.itemWide : ''}`}
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0, transition: { duration: 0.2 } }}
                                transition={{ duration: 0.4, ease: EASE }}
                            >
                                <ProjectCard project={project} size={size} priority={i < 2} />
                            </motion.li>
                        );
                    })}
                </AnimatePresence>
            </ul>
        </div>
    );
}
