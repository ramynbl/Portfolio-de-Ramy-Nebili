'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { track } from '@/lib/analytics';
import styles from './ContactForm.module.css';

const TIMEOUT = 15000;

/**
 * Formulaire de la page /contact. L'envoi passe par la route /api/contact
 * (Resend) en arrière-plan : le visiteur ne quitte pas le site. Sans
 * JavaScript, le formulaire part quand même, par l'envoi classique du
 * navigateur, et la route renvoie vers /contact avec `envoye=1` ou `erreur=1`.
 *
 * @param {object} props.entry { id, label, subject, placeholder }
 * @param {'idle'|'sent'|'error'} props.initialStatus état lu dans l'adresse (envoi sans JavaScript)
 */
export default function ContactForm({ email, entry, isHiring, projectTypes, initialStatus = 'idle' }) {
    const [status, setStatus] = useState(initialStatus); // idle | sending | sent | error
    const [sender, setSender] = useState(null);
    const [draft, setDraft] = useState('');
    const [errorCode, setErrorCode] = useState(null);
    const doneRef = useRef(null);

    // Le formulaire disparaît à la confirmation : on y déplace le focus.
    useEffect(() => {
        if (status === 'sent') doneRef.current?.focus();
    }, [status]);

    const send = async (data) => {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), TIMEOUT);
        try {
            const res = await fetch('/api/contact', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
                body: JSON.stringify(Object.fromEntries(data)),
                signal: controller.signal,
            });
            const json = await res.json().catch(() => ({}));
            // On ne confirme que sur un succès explicite.
            if (!res.ok || json.ok !== true) throw new Error(json.error || 'refused');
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
        setErrorCode(null);
        try {
            await send(data);
            setSender({ name: data.get('nom'), email: data.get('email') });
            setStatus('sent');
            track('contact_click', { method: 'formulaire', placement: 'page' });
        } catch (error) {
            setErrorCode(error.message);
            setStatus('error');
        }
    };

    if (status === 'sent') {
        return (
            <div className={styles.done} ref={doneRef} tabIndex={-1} role="status">
                <h2 className={styles.doneTitle}>Message envoyé.</h2>
                {sender ? (
                    <p>Merci {sender.name}. Je vous réponds à {sender.email}. Un accusé de réception vient de partir à cette adresse.</p>
                ) : (
                    <p>Merci. Je vous réponds à l&apos;adresse indiquée, où un accusé de réception vient de partir.</p>
                )}
                <button type="button" className={styles.again} onClick={() => { setSender(null); setStatus('idle'); }}>
                    Écrire un autre message
                </button>
            </div>
        );
    }

    const sending = status === 'sending';
    const mailto = `mailto:${email}?subject=${encodeURIComponent(entry.subject)}&body=${encodeURIComponent(draft)}`;

    return (
        <form
            action="/api/contact"
            method="POST"
            className={styles.form}
            onSubmit={onSubmit}
            aria-label={entry.label}
            aria-busy={sending}
        >
            {/* Type de demande : le serveur en déduit le sujet et les champs attendus */}
            <input type="hidden" name="pour" value={entry.id} />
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
                        <select id="cf-type" name="type" defaultValue={projectTypes[0]}>
                            {projectTypes.map((t) => <option key={t} value={t}>{t}</option>)}
                        </select>
                    </div>
                )}

                <div className={`${styles.field} ${styles.full}`}>
                    <label htmlFor="cf-email">Email</label>
                    <input id="cf-email" type="email" name="email" required maxLength={200} autoComplete="email" spellCheck={false} placeholder="vous@entreprise.fr" />
                </div>

                <div className={`${styles.field} ${styles.full}`}>
                    <label htmlFor="cf-message">Message</label>
                    <textarea id="cf-message" name="message" required maxLength={5000} rows={5} placeholder={entry.placeholder} />
                </div>
            </div>

            {status === 'error' && (
                <p className={styles.error} role="alert">
                    {errorCode === 'rate_limited'
                        ? <>Trop d&apos;envois en peu de temps. Attendez quelques minutes, ou{' '}</>
                        : <>L&apos;envoi n&apos;a pas abouti. {draft ? 'Votre texte est toujours là : réessayez, ou' : 'Réessayez, ou'}{' '}</>}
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
