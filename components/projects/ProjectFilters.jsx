'use client';

import { motion } from 'framer-motion';
import styles from './ProjectFilters.module.css';

/**
 * Filtres par type de projet. L'indicateur glisse sous la puce active.
 * options : [{ value, label, count }], la première est « Tous ».
 */
export default function ProjectFilters({ options, value, onChange }) {
    return (
        <div className={styles.filters} role="group" aria-label="Filtrer les projets">
            {options.map((o) => {
                const on = o.value === value;
                return (
                    <button
                        key={o.value}
                        type="button"
                        className={`${styles.chip} ${on ? styles.on : ''}`}
                        aria-pressed={on}
                        onClick={() => onChange(o.value)}
                    >
                        {on && (
                            <motion.span
                                layoutId="project-filter"
                                className={styles.indicator}
                                transition={{ type: 'spring', stiffness: 420, damping: 36 }}
                            />
                        )}
                        <span className={styles.label}>{o.label}</span>
                        <span className={styles.count}>{o.count}</span>
                    </button>
                );
            })}
        </div>
    );
}
