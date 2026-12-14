'use client';

import { useState } from 'react';
import Link from 'next/link';
import { FiArrowRight, FiArrowUpRight, FiDownload } from 'react-icons/fi';
import ContactForm from './ContactForm';
import styles from './ContactEntries.module.css';

/**
 * Page /contact : le visiteur dit pourquoi il vient, le formulaire et les
 * informations à côté suivent. Les champs communs gardent leur contenu
 * quand on change d'entrée. Le choix est un vrai groupe de boutons radio :
 * flèches du clavier et lecteurs d'écran fonctionnent sans rien ajouter.
 */
export default function ContactEntries({
    initial, initialStatus, contact, email, location, formation, linkedin, cv, domains,
}) {
    const [active, setActive] = useState(initial);
    const index = contact.entries.findIndex((e) => e.id === active);
    const entry = contact.entries[index];
    const isHiring = active === 'recrutement';

    const choose = (id) => {
        setActive(id);
        // Adresse partageable, sans recharger ni ajouter d'étape à l'historique.
        window.history.replaceState(null, '', `?pour=${id}`);
    };

    return (
        <div className={styles.wrap}>
            <h1 id="contact-question" className={styles.title}>{contact.question}</h1>

            <div className={styles.choice} role="radiogroup" aria-labelledby="contact-question" data-active={index}>
                <span className={styles.slab} aria-hidden="true" />
                {contact.entries.map((e) => (
                    <label key={e.id} className={styles.option}>
                        <input
                            type="radio"
                            name="pour"
                            value={e.id}
                            checked={active === e.id}
                            onChange={() => choose(e.id)}
                            className="visually-hidden"
                        />
                        <span>{e.label}</span>
                    </label>
                ))}
            </div>

            <div className={styles.grid}>
                <ContactForm email={email} entry={entry} isHiring={isHiring} projectTypes={contact.projectTypes} initialStatus={initialStatus} />

                <aside className={styles.aside} key={active} aria-label={isHiring ? 'L\'essentiel pour recruter' : 'Ce que je prends en charge'}>
                    {isHiring ? (
                        <>
                            <dl className={styles.facts}>
                                <div>
                                    <dt>Recherche</dt>
                                    <dd>{formation.searching}</dd>
                                </div>
                                <div>
                                    <dt>Disponibilité</dt>
                                    <dd>Immédiate, pour {formation.duration}</dd>
                                </div>
                                <div>
                                    <dt>Rythme</dt>
                                    <dd>{formation.rhythm}</dd>
                                </div>
                                <div>
                                    <dt>Formation</dt>
                                    <dd>{formation.diploma}, {formation.school}</dd>
                                    <dd className={styles.sub}>{formation.rncp}</dd>
                                </div>
                                <div>
                                    <dt>Lieu</dt>
                                    <dd>{location} et Île-de-France, télétravail possible</dd>
                                </div>
                            </dl>
                            <div className={styles.actions}>
                                {cv && (
                                    <a href={cv.file} download className={styles.action}>
                                        Télécharger mon CV <FiDownload aria-hidden="true" />
                                    </a>
                                )}
                                <a href={linkedin} target="_blank" rel="noopener noreferrer" className={styles.action}>
                                    Voir mon LinkedIn <FiArrowUpRight aria-hidden="true" />
                                </a>
                            </div>
                        </>
                    ) : (
                        <>
                            <p className={styles.pitch}>{contact.pitch}</p>
                            <ul className={styles.domains}>
                                {domains.map((d) => <li key={d}>{d}</li>)}
                            </ul>
                            <div className={styles.actions}>
                                <Link href="/projects" className={styles.action}>
                                    Voir mes projets <FiArrowRight aria-hidden="true" />
                                </Link>
                                <a href={`mailto:${email}`} className={styles.action}>
                                    {email} <FiArrowUpRight aria-hidden="true" />
                                </a>
                            </div>
                        </>
                    )}
                </aside>
            </div>
        </div>
    );
}
