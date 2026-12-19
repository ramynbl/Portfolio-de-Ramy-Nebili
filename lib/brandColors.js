/**
 * Couleurs de marque au choix du visiteur (pastille de la barre, ColorPicker).
 * Le jaune est la couleur par défaut : celle de globals.css, de l'icône,
 * de l'image de partage et des e-mails, qui ne suivent pas ce choix.
 * Toutes restent assez claires pour le texte noir (--on-brand) posé dessus.
 */
export const BRAND_COLORS = {
    jaune: { label: 'Jaune', brand: '#faaa0e', hover: '#ffbe3d' },
    ocre: { label: 'Ocre', brand: '#e9b44c', hover: '#f2c46c' },
    citron: { label: 'Citron', brand: '#f5e663', hover: '#f8ee8c' },
    orange: { label: 'Orange', brand: '#ff5a1f', hover: '#ff7a47' },
    peche: { label: 'Pêche', brand: '#ffb38a', hover: '#ffc7a8' },
    rouge: { label: 'Rouge', brand: '#ff4d4d', hover: '#ff7070' },
    framboise: { label: 'Framboise', brand: '#ff4f8b', hover: '#ff74a3' },
    rose: { label: 'Rose', brand: '#ff7eb6', hover: '#ff9cc8' },
    lilas: { label: 'Lilas', brand: '#b79cff', hover: '#cab5ff' },
    bleu: { label: 'Bleu', brand: '#6c8cff', hover: '#8ca5ff' },
    ciel: { label: 'Bleu ciel', brand: '#5cc8ff', hover: '#85d6ff' },
    turquoise: { label: 'Turquoise', brand: '#2fd3d3', hover: '#5cdede' },
    menthe: { label: 'Menthe', brand: '#3ee6a8', hover: '#6aecbc' },
    vert: { label: 'Vert', brand: '#c6f432', hover: '#d4f75e' },
};

export const DEFAULT_BRAND = 'jaune';
export const BRAND_KEY = 'couleur';

const soft = (hex) => {
    const n = parseInt(hex.slice(1), 16);
    return `rgba(${n >> 16}, ${(n >> 8) & 255}, ${n & 255}, 0.12)`;
};

export function applyBrand(name) {
    const c = BRAND_COLORS[name];
    if (!c) return;
    const s = document.documentElement.style;
    s.setProperty('--brand', c.brand);
    s.setProperty('--brand-hover', c.hover);
    s.setProperty('--brand-soft', soft(c.brand));
    window.dispatchEvent(new CustomEvent('brandchange', { detail: c.brand }));
}

/** Script posé dans <head> : applique la couleur gardée avant le premier affichage. */
export const BRAND_BOOT = `try{var c=${JSON.stringify(
    Object.fromEntries(Object.entries(BRAND_COLORS).map(([k, v]) => [k, [v.brand, v.hover, soft(v.brand)]]))
)}[localStorage.getItem('${BRAND_KEY}')];if(c){var s=document.documentElement.style;s.setProperty('--brand',c[0]);s.setProperty('--brand-hover',c[1]);s.setProperty('--brand-soft',c[2]);}}catch(e){}`;
