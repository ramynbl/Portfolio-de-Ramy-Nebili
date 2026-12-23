import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fetchSearch } from '../../lib/admin/searchConsole.js';
import { periodRanges } from '../../lib/admin/period.js';

const ranges = periodRanges(28, new Date('2026-12-23T10:00:00Z'), 3);
const site = 'https://ramynebili.fr/';

test('aucune donnée : zéros, position inconnue', async () => {
    const r = await fetchSearch(ranges, site, async () => ({}));
    assert.deepEqual(r.clicks, { current: 0, previous: 0 });
    assert.deepEqual(r.impressions, { current: 0, previous: 0 });
    assert.deepEqual(r.position, { current: null, previous: null });
    assert.deepEqual([r.queries, r.pages], [[], []]);
});

test('réponses remplies : adresse encodée, requêtes et chemins des pages', async () => {
    const urls = [];
    const post = async (url, body) => {
        urls.push(url);
        const dimension = body.dimensions?.[0];
        if (dimension === 'query') return { rows: [{ keys: ['ramy nebili'], clicks: 29, impressions: 40, position: 1.12 }] };
        if (dimension === 'page') return { rows: [{ keys: ['https://ramynebili.fr/about'], clicks: 3, impressions: 90, position: 12 }] };
        const current = body.startDate === ranges.current.startDate;
        return { rows: [{ clicks: current ? 47 : 42, impressions: current ? 1380 : 1130, position: current ? 14.2 : 15.6 }] };
    };
    const r = await fetchSearch(ranges, site, post);
    assert.ok(urls.every((u) => u.includes('/sites/https%3A%2F%2Framynebili.fr%2F/searchAnalytics/query')));
    assert.deepEqual(r.clicks, { current: 47, previous: 42 });
    assert.deepEqual(r.impressions, { current: 1380, previous: 1130 });
    assert.deepEqual(r.position, { current: 14.2, previous: 15.6 });
    assert.deepEqual(r.queries, [{ query: 'ramy nebili', clicks: 29, position: 1.12 }]);
    assert.deepEqual(r.pages, [{ page: '/about', clicks: 3, position: 12 }]);
});
