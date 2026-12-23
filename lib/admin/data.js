// Lecture des chiffres du backoffice. Serveur uniquement : session vérifiée,
// réponses gardées une heure (une erreur n'est jamais gardée).
import { unstable_cache } from 'next/cache';
import { headers } from 'next/headers';
import { getToken } from 'next-auth/jwt';
import { adminSession } from '@/auth';
import { fetchGa } from './ga4.js';
import { apiPost } from './google.js';
import { dayInParis, periodRanges } from './period.js';
import { settle } from './result.js';
import { fetchSearch } from './searchConsole.js';
import { accessTokenFor } from './tokens.js';

const HOUR = { revalidate: 3600 };
// Midi UTC : le jour reste le même à l'heure de Paris.
const noon = (day) => new Date(`${day}T12:00:00Z`);

// Créés à chaque lecture pour porter le jeton, qui ne fait pas partie de la clé du cache.
const readGa = (post) =>
    unstable_cache(
        (days, today, property) => fetchGa(periodRanges(days, noon(today), 1), property, post),
        ['backoffice-ga4'],
        HOUR,
    );
const readSearch = (post) =>
    unstable_cache(
        (days, today, site) => fetchSearch(periodRanges(days, noon(today), 3), site, post),
        ['backoffice-search-console'],
        HOUR,
    );

const logged = (source, promise) =>
    promise.catch((error) => {
        console.error(`[backoffice] ${source} : ${error.message}`);
        throw error;
    });

/** Le jeton Google de la session en cours, renouvelé s'il le faut. */
async function accessToken() {
    const incoming = await headers();
    const token = await getToken({
        req: { headers: incoming },
        secret: process.env.AUTH_SECRET,
        // En https, Auth.js préfixe le nom de son cookie.
        secureCookie: (incoming.get('cookie') || '').includes('__Secure-authjs.session-token'),
    });
    return accessTokenFor(token, { clientId: process.env.AUTH_GOOGLE_ID, clientSecret: process.env.AUTH_GOOGLE_SECRET });
}

/**
 * Les deux sources ; { expired: true } s'il faut se reconnecter à Google ;
 * null sans session autorisée.
 */
export async function readDashboard(days) {
    if (!(await adminSession())) return null;
    const access = await settle(logged('connexion Google', accessToken()));
    if (access.status === 'error') return { ga: access, search: access };
    if (!access.value) return { expired: true };

    const post = apiPost(access.value);
    const today = dayInParis(new Date());
    const [ga, search] = await Promise.all([
        settle(logged('GA4', readGa(post)(days, today, process.env.GA4_PROPERTY_ID))),
        settle(logged('Search Console', readSearch(post)(days, today, process.env.SEARCH_CONSOLE_SITE_URL))),
    ]);
    return { ga, search };
}
