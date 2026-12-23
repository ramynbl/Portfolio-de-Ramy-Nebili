import { test } from 'node:test';
import assert from 'node:assert/strict';
import { accessTokenFor, hasScopes, SCOPES } from '../../lib/admin/tokens.js';
import { apiPost } from '../../lib/admin/google.js';

const now = Date.parse('2026-12-23T10:00:00Z');
const seconds = now / 1000;
const client = { clientId: 'id', clientSecret: 'secret', now };
const answer = (status, body) => async () => new Response(JSON.stringify(body), { status });
const never = async () => assert.fail('aucun appel attendu');

test('les deux lectures doivent être accordées', () => {
    assert.equal(hasScopes(['openid', ...SCOPES].join(' ')), true);
    assert.equal(hasScopes(`openid ${SCOPES[0]}`), false);
    assert.equal(hasScopes(undefined), false);
});

test('jeton encore valide : réutilisé sans appel', async () => {
    const token = { accessToken: 'actuel', expiresAt: seconds + 600 };
    assert.equal(await accessTokenFor(token, { ...client, fetch: never }), 'actuel');
});

test('jeton expiré : renouvelé avec le jeton de rafraîchissement', async () => {
    let sent;
    const fetch = async (url, options) => {
        sent = { url, body: Object.fromEntries(options.body) };
        return new Response(JSON.stringify({ access_token: 'neuf', expires_in: 3600 }));
    };
    const token = { accessToken: 'vieux', refreshToken: 'r', expiresAt: seconds + 30 };
    assert.equal(await accessTokenFor(token, { ...client, fetch }), 'neuf');
    assert.equal(sent.url, 'https://oauth2.googleapis.com/token');
    assert.deepEqual(sent.body, { client_id: 'id', client_secret: 'secret', grant_type: 'refresh_token', refresh_token: 'r' });
});

test('autorisation expirée ou absente : null, il faut se reconnecter', async () => {
    const token = { accessToken: 'vieux', refreshToken: 'r', expiresAt: seconds - 1 };
    assert.equal(await accessTokenFor(token, { ...client, fetch: answer(400, { error: 'invalid_grant' }) }), null);
    assert.equal(await accessTokenFor({ expiresAt: seconds - 1 }, { ...client, fetch: never }), null);
    assert.equal(await accessTokenFor(null, { ...client, fetch: never }), null);
});

test('panne de Google : erreur, pas une reconnexion', async () => {
    const token = { refreshToken: 'r', expiresAt: seconds - 1 };
    await assert.rejects(accessTokenFor(token, { ...client, fetch: answer(503, {}) }), /503/);
});

test('les lectures portent le jeton de la personne connectée', async () => {
    let sent;
    const post = apiPost('jeton', async (url, options) => {
        sent = options;
        return new Response('{"ok":1}');
    });
    assert.deepEqual(await post('https://exemple.test', { a: 1 }), { ok: 1 });
    assert.equal(sent.headers.Authorization, 'Bearer jeton');
    assert.equal(sent.body, '{"a":1}');
});

test('refus de Google : erreur avec son code', async () => {
    const post = apiPost('jeton', answer(403, { error: 'interdit' }));
    await assert.rejects(post('https://exemple.test', {}), (error) => error.status === 403);
});
