import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fetchGa } from '../../lib/admin/ga4.js';
import { normalizeKey } from '../../lib/admin/google.js';
import { periodRanges } from '../../lib/admin/period.js';

const ranges = periodRanges(7, new Date('2026-12-23T10:00:00Z'), 1); // du 16 au 22 déc.
const empty = async (url, body) => ({ reports: body.requests.map(() => ({})) });

const row = (dimensions, metrics) => ({
    dimensionValues: dimensions.map((value) => ({ value })),
    metricValues: metrics.map((value) => ({ value: String(value) })),
});

/** Répond à chaque requête d'après sa première dimension et ses filtres. */
const filled = async (url, body) => ({
    reports: body.requests.map((request) => {
        const dimensions = (request.dimensions || []).map((d) => d.name).join(',');
        const filter = JSON.stringify(request.dimensionFilter || {});
        if (!dimensions) return { rows: [row(['current'], [214, 260]), row(['previous'], [181, 200])] };
        if (dimensions === 'date') return { rows: [row(['20261216'], [5]), row(['20261222'], [9])] };
        if (dimensions === 'sessionSource') return { rows: [row(['(direct)'], [64]), row(['google'], [92])] };
        if (dimensions === 'eventName') return { rows: [row(['cv_download', 'current'], [9]), row(['cv_download', 'previous'], [6]), row(['contact_click', 'current'], [6])] };
        if (dimensions === 'customEvent:method') return { rows: [row(['linkedin'], [3]), row(['(not set)'], [1])] };
        if (dimensions === 'pagePath,eventName') {
            return { rows: [
                row(['/projects/stk', 'project_view'], [44]),
                row(['/projects/stk', 'demo_start'], [19]),
                row(['/projects/arktic', 'project_view'], [21]),
                row(['/projects/arktic', 'project_link_click'], [1]),
                row(['/about', 'project_link_click'], [4]),
            ] };
        }
        if (filter.includes('cv_download')) return { rows: [row(['/about'], [5]), row(['/contact'], [4])] };
        return { rows: [row(['/'], [302]), row(['/admin'], [50]), row(['/about'], [74]), row(['/projects/stk'], [44])] };
    }),
});

test('aucune donnée : zéros et listes vides', async () => {
    const { data, methods } = await fetchGa(ranges, '1', empty);
    assert.deepEqual(data.visitors, { current: 0, previous: 0 });
    assert.deepEqual(data.contacts, { current: 0, previous: 0 });
    assert.equal(data.daily.length, 7);
    assert.ok(data.daily.every((d) => d.visitors === 0));
    assert.deepEqual([data.sources, data.pages, data.cvByPage, data.projects, methods], [[], [], [], [], []]);
});

test('dimension method absente : seul ce détail manque', async () => {
    const post = async (url, body) => {
        if (JSON.stringify(body).includes('customEvent:method')) throw Object.assign(new Error('invalid'), { status: 400 });
        return filled(url, body);
    };
    const { data, methods } = await fetchGa(ranges, '1', post);
    assert.equal(methods, null);
    assert.equal(data.visitors.current, 214);
});

test('une autre erreur remonte', async () => {
    const post = async () => { throw Object.assign(new Error('refusé'), { status: 403 }); };
    await assert.rejects(fetchGa(ranges, '1', post), /refusé/);
});

test('réponses remplies : totaux, jours, sources, pages et projets', async () => {
    const { data, methods } = await fetchGa(ranges, '1', filled);
    assert.deepEqual(data.visitors, { current: 214, previous: 181 });
    assert.deepEqual(data.sessions, { current: 260, previous: 200 });
    assert.deepEqual(data.cv, { current: 9, previous: 6 });
    assert.deepEqual(data.contacts, { current: 6, previous: 0 });
    assert.deepEqual(data.daily[0], { date: '2026-12-16', visitors: 5 });
    assert.deepEqual(data.daily[6], { date: '2026-12-22', visitors: 9 });
    assert.deepEqual(data.sources, [{ label: 'Google', value: 92 }, { label: 'Accès direct', value: 64 }]);
    assert.deepEqual(data.pages, [{ label: 'Accueil', value: 302 }, { label: 'À propos', value: 74 }, { label: '/projects/stk', value: 44 }]);
    assert.deepEqual(data.cvByPage, [{ label: 'À propos', value: 5 }, { label: 'Contact', value: 4 }]);
    assert.deepEqual(data.projects, [
        { slug: 'stk', views: 44, demos: 19, clicks: 0 },
        { slug: 'arktic', views: 21, demos: 0, clicks: 1 },
    ]);
    assert.deepEqual(methods, [{ label: 'LinkedIn', value: 3 }, { label: 'Non précisé', value: 1 }]);
});

test('clé privée collée avec des \\n écrits et des guillemets', () => {
    assert.equal(normalizeKey('"A\\nB\\n"'), 'A\nB\n');
    assert.equal(normalizeKey('A\nB\n'), 'A\nB\n');
    assert.equal(normalizeKey(undefined), '');
});
