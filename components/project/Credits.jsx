'use client';

import { useRef } from 'react';
import { FiX } from 'react-icons/fi';
import styles from './Credits.module.css';

/**
 * Un bouton « Crédits » qui ouvre le générique de l'équipe dans une fenêtre
 * (élément dialog natif : Échap ferme, le focus est gardé dedans).
 */
export default function Credits({ team, className = '' }) {
    const dialog = useRef(null);
    return (
        <>
            <button type="button" className={className} onClick={() => dialog.current?.showModal()}>
                Crédits
            </button>
            <dialog
                ref={dialog}
                className={styles.dialog}
                aria-labelledby="credits-titre"
                onClick={(e) => e.target === dialog.current && dialog.current.close()}
            >
                <div className={styles.panel}>
                    <button type="button" className={styles.close} onClick={() => dialog.current?.close()} aria-label="Fermer les crédits">
                        <FiX aria-hidden="true" />
                    </button>
                    <h2 id="credits-titre" className={styles.title}>{team.title}</h2>
                    <dl className={styles.list}>
                        {team.members.map((m, i) => (
                            <div key={m.name} className={`${styles.row} ${m.me ? styles.me : ''}`} style={{ '--i': i }}>
                                <dt className={styles.name}>{m.name}</dt>
                                <dd className={styles.role}>{m.role}</dd>
                            </div>
                        ))}
                    </dl>
                    {team.note && (
                        <p className={styles.note}>
                            {team.note}
                            {team.link && (
                                <>
                                    {' '}
                                    <a href={team.link.href} target="_blank" rel="noopener noreferrer">{team.link.label}</a>
                                </>
                            )}
                        </p>
                    )}
                </div>
            </dialog>
        </>
    );
}
