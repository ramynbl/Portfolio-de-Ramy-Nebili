// Mesure d'audience GA4, chargée seulement après accord du visiteur.
// L'ID de mesure est public (visible dans le code de la page).
export const GA_ID = 'G-9CWH0687BX';

const KEY = 'consent-audience';
const SIX_MONTHS = 1000 * 60 * 60 * 24 * 182; // au-delà, la question est reposée
export const CHANGE = 'consent:change';
export const OPEN = 'consent:open';

/** 'granted', 'denied' ou null (pas encore répondu, ou réponse trop ancienne). */
export function readConsent() {
    try {
        const saved = JSON.parse(localStorage.getItem(KEY));
        return saved && Date.now() - saved.at < SIX_MONTHS ? saved.value : null;
    } catch {
        return null;
    }
}

export function saveConsent(value) {
    try {
        localStorage.setItem(KEY, JSON.stringify({ value, at: Date.now() }));
    } catch {
        // Stockage bloqué : le choix vaut pour la page en cours seulement.
    }
    window[`ga-disable-${GA_ID}`] = value !== 'granted';
    if (value === 'granted') loadGA();
    else clearCookies();
    window.dispatchEvent(new CustomEvent(CHANGE, { detail: value }));
}

function gtag() {
    window.dataLayer.push(arguments);
}

export function loadGA() {
    window[`ga-disable-${GA_ID}`] = false;
    if (window.gaLoaded) return;
    window.gaLoaded = true;
    window.dataLayer = window.dataLayer || [];
    gtag('js', new Date());
    gtag('config', GA_ID, {
        allow_google_signals: false,
        allow_ad_personalization_signals: false,
        cookie_expires: 60 * 60 * 24 * 390, // 13 mois
    });
    // En local et sur les préversions, rien ne part vers Google.
    if (!window.location.hostname.endsWith('ramynebili.fr')) return;
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
    document.head.appendChild(script);
}

function clearCookies() {
    const host = window.location.hostname.replace(/^www\./, '');
    document.cookie.split(';').forEach((c) => {
        const name = c.split('=')[0].trim();
        if (!name.startsWith('_ga')) return;
        ['', `; domain=.${host}`].forEach((domain) => {
            document.cookie = `${name}=; max-age=0; path=/${domain}`;
        });
    });
}

/** Envoie un événement si le visiteur a accepté, sinon ne fait rien. */
export function track(event, params) {
    if (typeof window === 'undefined' || !window.gaLoaded || window[`ga-disable-${GA_ID}`]) return;
    gtag('event', event, params);
}
