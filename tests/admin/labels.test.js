import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pageLabel } from '../../lib/admin/labels.js';

const projects = [{ slug: 'stk', title: 'STK' }];

test('une adresse de page devient son nom', () => {
    assert.equal(pageLabel('/', projects), 'Accueil');
    assert.equal(pageLabel('/about', projects), 'À propos');
    assert.equal(pageLabel('/projects/stk', projects), 'STK');
    assert.equal(pageLabel('/projects/stk/', projects), 'STK');
    assert.equal(pageLabel('/projects/inconnu', projects), '/projects/inconnu');
    assert.equal(pageLabel('Contact', projects), 'Contact'); // déjà traduite
});
