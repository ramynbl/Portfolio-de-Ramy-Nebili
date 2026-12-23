// Lecture de Google Search Console : clics, impressions, position, requêtes et pages.
import { googlePost } from './google.js';

const SCOPE = 'https://www.googleapis.com/auth/webmasters.readonly';

const path = (address) => {
    try {
        return new URL(address).pathname;
    } catch {
        return address;
    }
};

export async function fetchSearch(ranges, siteUrl, post = googlePost) {
    const url = `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(siteUrl)}/searchAnalytics/query`;
    const query = async (body) => (await post(url, body, SCOPE)).rows || [];

    const [now, before, queries, pages] = await Promise.all([
        query(ranges.current),
        query(ranges.previous),
        query({ ...ranges.current, dimensions: ['query'], rowLimit: 10 }),
        query({ ...ranges.current, dimensions: ['page'], rowLimit: 10 }),
    ]);
    const both = (field, fallback) => ({ current: now[0]?.[field] ?? fallback, previous: before[0]?.[field] ?? fallback });

    return {
        clicks: both('clicks', 0),
        impressions: both('impressions', 0),
        position: both('position', null),
        queries: queries.map((r) => ({ query: r.keys[0], clicks: r.clicks, position: r.position })),
        pages: pages.map((r) => ({ page: path(r.keys[0]), clicks: r.clicks, position: r.position })),
    };
}
