// Périodes du backoffice et écarts avec la période précédente.

const DAYS = [7, 28, 90];

/** 7, 28 ou 90 jours ; 28 pour tout le reste. */
export function parsePeriod(value) {
    return DAYS.includes(Number(value)) ? Number(value) : 28;
}

const paris = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' });

/** Jour AAAA-MM-JJ à l'heure de Paris. */
export const dayInParis = (date) => paris.format(date);

/** Ajoute (ou retire) des jours à un jour AAAA-MM-JJ. */
export function addDays(day, count) {
    const date = new Date(`${day}T00:00:00Z`);
    date.setUTCDate(date.getUTCDate() + count);
    return date.toISOString().slice(0, 10);
}

/**
 * Période affichée et période précédente de même longueur.
 * `lagDays` : retard de la source (1 pour GA4, 3 pour Search Console).
 */
export function periodRanges(days, now, lagDays) {
    const end = addDays(dayInParis(now), -lagDays);
    const range = (endDate) => ({ startDate: addDays(endDate, 1 - days), endDate });
    const current = range(end);
    return { current, previous: range(addDays(current.startDate, -1)) };
}

const flat = { direction: 'flat', label: 'stable' };

/** Écart en pourcentage quand la base est assez grande (20), sinon en nombre. */
export function delta(current, previous) {
    const diff = current - previous;
    const size = previous >= 20 ? Math.round((Math.abs(diff) / previous) * 100) : Math.abs(diff);
    if (!size) return flat;
    return { direction: diff > 0 ? 'up' : 'down', label: previous >= 20 ? `${size} %` : String(size) };
}

/** Position dans Google : une valeur plus petite est meilleure. */
export function positionDelta(current, previous) {
    if (current == null || previous == null) return null;
    const gain = Math.round((previous - current) * 10) / 10;
    if (!gain) return flat;
    const size = Math.abs(gain).toFixed(1).replace('.', ',');
    return gain > 0 ? { direction: 'up', label: `mieux de ${size}` } : { direction: 'down', label: `moins bien de ${size}` };
}
