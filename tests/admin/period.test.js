import { test } from 'node:test';
import assert from 'node:assert/strict';
import { delta, parsePeriod, periodRanges, positionDelta } from '../../lib/admin/period.js';

test('période inconnue : 28 jours', () => {
    assert.equal(parsePeriod('abc'), 28);
    assert.equal(parsePeriod(undefined), 28);
    assert.equal(parsePeriod('90'), 90);
    assert.equal(parsePeriod('7'), 7);
});

test('périodes jusqu\'à la veille, heure de Paris', () => {
    const r = periodRanges(28, new Date('2026-12-22T23:30:00Z'), 1); // 23 déc. à Paris
    assert.deepEqual(r.current, { startDate: '2026-11-25', endDate: '2026-12-22' });
    assert.deepEqual(r.previous, { startDate: '2026-10-28', endDate: '2026-11-24' });
});

test('écarts : pourcentage à partir de 20, sinon différence', () => {
    assert.deepEqual(delta(214, 181), { direction: 'up', label: '18 %' });
    assert.deepEqual(delta(6, 7), { direction: 'down', label: '1' });
    assert.deepEqual(delta(0, 0), { direction: 'flat', label: 'stable' });
});

test('position : plus petite est meilleure, inconnue sans écart', () => {
    assert.deepEqual(positionDelta(14.2, 15.6), { direction: 'up', label: 'mieux de 1,4' });
    assert.deepEqual(positionDelta(15.6, 14.2), { direction: 'down', label: 'moins bien de 1,4' });
    assert.deepEqual(positionDelta(3.01, 3), { direction: 'flat', label: 'stable' });
    assert.equal(positionDelta(null, 15), null);
});
