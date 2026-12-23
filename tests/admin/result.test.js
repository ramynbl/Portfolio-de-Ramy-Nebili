import { test } from 'node:test';
import assert from 'node:assert/strict';
import { settle } from '../../lib/admin/result.js';

test('une source en panne reste isolée', async () => {
    assert.deepEqual(await settle(Promise.resolve(1)), { status: 'ok', value: 1 });
    assert.deepEqual(await settle(Promise.reject(new Error('x'))), { status: 'error' });
});
