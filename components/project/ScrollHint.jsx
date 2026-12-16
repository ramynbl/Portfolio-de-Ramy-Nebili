'use client';

import styles from './Project.module.css';

/** Invitation à défiler, en bas de la couverture : un clic descend à la suite. */
export default function ScrollHint() {
    const go = (e) => {
        const hero = e.currentTarget.closest('section');
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.scrollTo({ top: hero.offsetTop + hero.offsetHeight, behavior: reduce ? 'auto' : 'smooth' });
    };
    return (
        <button type="button" className={styles.scrollHint} onClick={go}>
            Défiler
            <span className={styles.scrollTrack} aria-hidden="true">
                <span className={styles.scrollDot} />
            </span>
        </button>
    );
}
