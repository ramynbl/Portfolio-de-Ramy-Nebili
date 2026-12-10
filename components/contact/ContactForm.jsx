'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import styles from './ContactForm.module.css';

const TIMEOUT = 15000;

/**
 * Formulaire de la page /contact. L'envoi passe par FormSubmit en arrière-plan :
 * le visiteur ne quitte pas le site. Sans JavaScript, le formulaire part
 * quand même, par l'envoi classique du navigateur.
 *
 * Point de bascule unique : pour passer à une route API + Resend, seul
 * l'appel de `send` change.
 *
 * @param {object} props.entry { id, label, subject, placeholder }
 */
export default function ContactForm({ email, entry, isHiring, projectTypes }) {
    const [status, setStatus] = useState('idle'); // idle | sending | sent | error
    const [sender, setSender] = useState(null);
    const [draft, setDraft] = useState('');
    const doneRef = useRef(null);

    // Le formulaire disparaît à la confirmation : on y déplace le focus.
    useEffect(() => {
        if (status === 'sent') doneRef.current?.focus();
    }, [status]);

    const send = async (data) => {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), TIMEOUT);
        try {
            const res = await fetch(`https://formsubmit.co/ajax/${email}`, {
                method: 'POST',
                headers: { Accept: 'application/json' },
                body: new URLSearchParams(data),
                signal: controller.signal,
            });
            const json = await res.json();
            // FormSubmit peut répondre 200 avec un échec : on ne confirme que sur un succès explicite.
            if (!res.ok || String(json.success) !== 'true') throw new Error('refused');
        } finally {
            clearTimeout(timer);
        }
    };

    const onSubmit = async (event) => {
        event.preventDefault();
        if (status === 'sending') return;
        const data = new FormData(event.currentTarget);
        setStatus('sending');
        setDraft(String(data.get('message')));
        try {
            await send(data);
            setSender({ name: data.get('nom'), email: data.get('email') });
            setStatus('sent');
        } catch {
            setStatus('error');
        }
    };

    if (status === 'sent') {
        return (
            <div className={styles.done} ref={doneRef} tabIndex={-1} role="status">
                <h2 className={styles.doneTitle}>Message envoyé.</h2>
                <p>Merci {sender.name}. Je vous réponds à {sender.email}.</p>
                <button type="button" className={styles.again} onClick={() => setStatus('idle')}>
                    Écrire un autre message
                </button>
            </div>
        );
    }

    const sending = status === 'sending';
    const mailto = `mailto:${email}?subject=${encodeURIComponent(entry.subject)}&body=${encodeURIComponent(draft)}`;

    return (
        <form
            action={`https://formsubmit.co/${email}`}
            method="POST"
            className={styles.form}
            onSubmit={onSubmit}
            aria-label={entry.label}
            aria-busy={sending}
        >
            {/* Configuration FormSubmit */}
            <input type="hidden" name="_subject" value={`Portfolio : ${entry.subject}`} />
            <input type="hidden" name="_template" value="table" />
            <input type="hidden" name="demande" value={entry.label} />
            {/* Piège à robots : un humain ne remplit jamais ce champ */}
            <input type="text" name="_honey" className={styles.honey} tabIndex={-1} autoComplete="off" aria-hidden="true" />

            <div className={styles.grid}>
                <div className={styles.field}>
                    <label htmlFor="cf-nom">Nom</label>
                    <input id="cf-nom" type="text" name="nom" required maxLength={120} autoComplete="name" />
                </div>

                {isHiring ? (
                    <div className={styles.field} key="entreprise">
                        <label htmlFor="cf-entreprise">Entreprise</label>
                        <input id="cf-entreprise" type="text" name="entreprise" required maxLength={120} autoComplete="organization" />
                    </div>
                ) : (
                    <div className={styles.field} key="type">
                        <label htmlFor="cf-type">Type de projet</label>
                        <select id="cf-type" name="type de projet" defaultValue={projectTypes[0]}>
                            {projectTypes.map((t) => <option key={t} value={t}>{t}</option>)}
                        </select>
                    </div>
                )}

                <div className={`${styles.field} ${styles.full}`}>
                    <label htmlFor="cf-email">Email</label>
                    <input id="cf-email" type="email" name="email" required maxLength={200} autoComplete="email" placeholder="vous@entreprise.fr" />
                </div>

                <div className={`${styles.field} ${styles.full}`}>
                    <label htmlFor="cf-message">Message</label>
                    <textarea id="cf-message" name="message" required maxLength={5000} rows={5} placeholder={entry.placeholder} />
                </div>
            </div>

            {status === 'error' && (
                <p className={styles.error} role="alert">
                    L&apos;envoi n&apos;a pas abouti. Votre texte est toujours là : réessayez, ou{' '}
                    <a href={mailto}>écrivez-moi directement par email</a>.
                </p>
            )}

            <div className={styles.foot}>
                <button type="submit" className={styles.submit} disabled={sending}>
                    {sending ? 'Envoi en cours…' : 'Envoyer le message'}
                </button>
                <p className={styles.note}>
                    Vos informations servent seulement à vous répondre.{' '}
                    <Link href="/confidentialite#formulaire">En savoir plus</Link>
                </p>
            </div>
        </form>
    );
}
