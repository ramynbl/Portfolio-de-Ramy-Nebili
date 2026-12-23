// Lecture de Google Analytics 4 : requêtes et mise en forme des réponses.
import { googlePost } from './google.js';
import { addDays } from './period.js';

const SCOPE = 'https://www.googleapis.com/auth/analytics.readonly';

const PAGES = {
    '/': 'Accueil',
    '/projects': 'Projets',
    '/about': 'À propos',
    '/contact': 'Contact',
    '/confidentialite': 'Confidentialité',
    '/conditions': 'Conditions',
};
const SOURCES = {
    '(direct)': 'Accès direct',
    '(not set)': 'Non précisé',
    google: 'Google',
    'linkedin.com': 'LinkedIn',
    'lnkd.in': 'LinkedIn',
    'github.com': 'GitHub',
};
const METHODS = { email: 'Email', linkedin: 'LinkedIn', formulaire: 'Formulaire', '(not set)': 'Non précisé' };

const named = (names) => names.map((name) => ({ name }));
const only = (...events) => ({ filter: { fieldName: 'eventName', inListFilter: { values: events } } });

function report(dateRanges, dimensions, metrics, extra) {
    return { dateRanges, dimensions: named(dimensions), metrics: named(metrics), ...extra };
}

const top = (metricName, limit) => ({ orderBys: [{ metric: { metricName }, desc: true }], limit });

/** Lignes d'une réponse : valeurs des dimensions, puis nombres. */
const rows = (response) =>
    (response?.rows || []).map((r) => ({
        keys: (r.dimensionValues || []).map((v) => v.value),
        values: (r.metricValues || []).map((v) => Number(v.value)),
    }));

/** Additionne par libellé, du plus grand au plus petit. */
function ranked(entries) {
    const totals = new Map();
    for (const [label, value] of entries) totals.set(label, (totals.get(label) || 0) + value);
    return [...totals].map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value);
}

/** Lit « current » et « previous » (le nom de la période est la dernière dimension). */
function compare(lines, match, column = 0) {
    const pick = (name) => lines.find((l) => l.keys.at(-1) === name && match(l))?.values[column] || 0;
    return { current: pick('current'), previous: pick('previous') };
}

function daily(response, { startDate, endDate }) {
    const counts = new Map(rows(response).map((l) => [l.keys[0], l.values[0]]));
    const days = [];
    for (let date = startDate; date <= endDate; date = addDays(date, 1)) {
        days.push({ date, visitors: counts.get(date.replaceAll('-', '')) || 0 });
    }
    return days;
}

function projects(response) {
    const bySlug = new Map();
    const field = { project_view: 'views', demo_start: 'demos', project_link_click: 'clicks' };
    for (const { keys: [path, event], values: [count] } of rows(response)) {
        // Le projet se lit dans l'adresse de la page où l'événement a eu lieu.
        const slug = path.match(/^\/projects\/([^/?#]+)\/?$/)?.[1];
        if (!slug || !field[event]) continue;
        const entry = bySlug.get(slug) || { slug, views: 0, demos: 0, clicks: 0 };
        entry[field[event]] += count;
        bySlug.set(slug, entry);
    }
    return [...bySlug.values()].sort((a, b) => b.views - a.views);
}

export async function fetchGa(ranges, propertyId, post = googlePost) {
    const url = `https://analyticsdata.googleapis.com/v1beta/properties/${propertyId}:batchRunReports`;
    const current = { ...ranges.current, name: 'current' };
    const both = [current, { ...ranges.previous, name: 'previous' }];
    const batch = async (requests) => (await post(url, { requests }, SCOPE)).reports || [];

    const [main, detail, methods] = await Promise.all([
        batch([
            report(both, [], ['activeUsers', 'sessions']),
            report([current], ['date'], ['activeUsers'], { limit: 100 }),
            report([current], ['sessionSource'], ['activeUsers'], top('activeUsers', 25)),
            report([current], ['pagePath'], ['screenPageViews'], top('screenPageViews', 10)),
            report(both, ['eventName'], ['eventCount'], { dimensionFilter: only('cv_download', 'contact_click') }),
        ]),
        batch([
            report([current], ['pagePath'], ['eventCount'], { dimensionFilter: only('cv_download') }),
            report([current], ['pagePath', 'eventName'], ['eventCount'], {
                dimensionFilter: only('project_view', 'demo_start', 'project_link_click'),
                limit: 250,
            }),
        ]),
        // Seul dans son lot : Google refuse la demande tant que la dimension
        // « method » n'est pas déclarée, sans que le reste doive disparaître.
        batch([report([current], ['customEvent:method'], ['eventCount'], { dimensionFilter: only('contact_click') })]).catch((error) => {
            if (error.status === 400) return null;
            throw error;
        }),
    ]);

    const [totals, days, sources, pages, events] = main;
    const [cvPages, projectEvents] = detail;
    const event = (name) => compare(rows(events), (l) => l.keys[0] === name);

    return {
        data: {
            visitors: compare(rows(totals), () => true, 0),
            sessions: compare(rows(totals), () => true, 1),
            cv: event('cv_download'),
            contacts: event('contact_click'),
            daily: daily(days, ranges.current),
            sources: ranked(rows(sources).map((l) => [SOURCES[l.keys[0]] || l.keys[0], l.values[0]])).slice(0, 6),
            pages: ranked(rows(pages).filter((l) => !l.keys[0].startsWith('/admin')).map((l) => [PAGES[l.keys[0]] || l.keys[0], l.values[0]])).slice(0, 6),
            cvByPage: ranked(rows(cvPages).map((l) => [PAGES[l.keys[0]] || l.keys[0], l.values[0]])),
            projects: projects(projectEvents),
        },
        methods: methods && ranked(rows(methods[0]).map((l) => [METHODS[l.keys[0]] || l.keys[0], l.values[0]])),
    };
}
