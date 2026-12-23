// Lecture des chiffres du backoffice. Serveur uniquement : session vérifiée,
// réponses gardées une heure (une erreur n'est jamais gardée).
import { unstable_cache } from 'next/cache';
import { adminSession } from '@/auth';
import { fetchGa } from './ga4.js';
import { dayInParis, periodRanges } from './period.js';
import { settle } from './result.js';
import { fetchSearch } from './searchConsole.js';

const HOUR = { revalidate: 3600 };
// Midi UTC : le jour reste le même à l'heure de Paris.
const noon = (day) => new Date(`${day}T12:00:00Z`);

const readGa = unstable_cache(
    (days, today, property) => fetchGa(periodRanges(days, noon(today), 1), property),
    ['backoffice-ga4'],
    HOUR,
);
const readSearch = unstable_cache(
    (days, today, site) => fetchSearch(periodRanges(days, noon(today), 3), site),
    ['backoffice-search-console'],
    HOUR,
);

const logged = (source, promise) =>
    promise.catch((error) => {
        console.error(`[backoffice] ${source} : ${error.message}`);
        throw error;
    });

/** Les deux sources, ou null sans session autorisée. */
export async function readDashboard(days) {
    if (!(await adminSession())) return null;
    const today = dayInParis(new Date());
    const [ga, search] = await Promise.all([
        settle(logged('GA4', readGa(days, today, process.env.GA4_PROPERTY_ID))),
        settle(logged('Search Console', readSearch(days, today, process.env.SEARCH_CONSOLE_SITE_URL))),
    ]);
    return { ga, search };
}
