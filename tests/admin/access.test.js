import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isAllowed } from '../../lib/admin/access.js';

const me = { email: 'Moi@Example.com', emailVerified: true };

test('seule l\'adresse autorisée et vérifiée entre', () => {
    assert.equal(isAllowed(me, 'moi@example.com'), true);
    assert.equal(isAllowed(me, ' moi@example.com '), true);
    assert.equal(isAllowed(me, 'autre@example.com'), false);
    assert.equal(isAllowed({ ...me, emailVerified: false }, 'moi@example.com'), false);
});

test('sans ADMIN_EMAIL, personne', () => {
    assert.equal(isAllowed(me, undefined), false);
    assert.equal(isAllowed({ email: '', emailVerified: true }, ''), false);
    assert.equal(isAllowed({ emailVerified: true }, 'moi@example.com'), false);
});
