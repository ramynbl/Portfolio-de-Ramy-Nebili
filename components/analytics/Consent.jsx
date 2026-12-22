'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { CHANGE, OPEN, loadGA, readConsent, saveConsent, track } from '@/lib/analytics';
import styles from './Consent.module.css';

const subscribe = (cb) => {
    window.addEventListener(CHANGE, cb);
    return () => window.removeEventListener(CHANGE, cb);
};

/** Où se trouve le lien cliqué : menu, haut de page, pied de page ou contenu. */
function placement(el) {
    if (el.closest('footer')) return 'pied_de_page';
    if (el.closest('header')) return 'barre_du_haut';
    if (el.closest('main')) return 'page';
    return 'menu';
}

function onClick(event) {
    const link = event.target.closest?.('a[href]');
    if (!link) return;
    const href = link.getAttribute('href');
    const where = placement(link);

    if (link.hasAttribute('download') && href.endsWith('.pdf')) track('cv_download', { placement: where });
    else if (href.startsWith('mailto:')) track('contact_click', { method: 'email', placement: where });
    else if (href.includes('linkedin.com')) track('contact_click', { method: 'linkedin', placement: where });
    // Liens sortants d'un projet (site en ligne, code) : dans le contenu seulement,
    // le GitHub général du haut et du bas de page ne compte pas.
    else if (/^https?:/.test(href) && where === 'page' && !/\/(confidentialite|conditions)/.test(window.location.pathname)) {
        track('project_link_click', { link_url: href, page_path: window.location.pathname });
    }
}

/** Bandeau de consentement et branchement des événements communs à tout le site. */
export default function Consent() {
    const pathname = usePathname();
    // Côté serveur, on ne sait rien : « pending » n'affiche pas le bandeau.
    const consent = useSyncExternalStore(subscribe, () => readConsent() || 'ask', () => 'pending');
    const [reopened, setReopened] = useState(false);

    useEffect(() => {
        if (readConsent() === 'granted') loadGA();
        const open = () => setReopened(true);
        window.addEventListener(OPEN, open);
        document.addEventListener('click', onClick, true);
        return () => {
            window.removeEventListener(OPEN, open);
            document.removeEventListener('click', onClick, true);
        };
    }, []);

    // Page projet vue (les pages vues générales sont mesurées par GA4 lui-même).
    useEffect(() => {
        const slug = pathname.match(/^\/projects\/([^/]+)/)?.[1];
        if (slug && consent === 'granted') track('project_view', { project: slug });
    }, [pathname, consent]);

    if (consent === 'pending' || (consent !== 'ask' && !reopened)) return null;

    const choose = (value) => {
        saveConsent(value);
        setReopened(false);
    };

    return (
        <section className={styles.banner} aria-label="Mesure d'audience">
            <p className={styles.text}>
                Puis-je mesurer les visites avec Google Analytics ? Des cookies ne sont posés que si vous acceptez.{' '}
                <Link href="/confidentialite#mesure">En savoir plus</Link>
            </p>
            <div className={styles.actions}>
                <button type="button" className={styles.button} onClick={() => choose('denied')}>Refuser</button>
                <button type="button" className={`${styles.button} ${styles.accept}`} onClick={() => choose('granted')}>Accepter</button>
            </div>
        </section>
    );
}
