// Noms affichés des pages du site.

export const PAGES = {
    '/': 'Accueil',
    '/projects': 'Projets',
    '/about': 'À propos',
    '/contact': 'Contact',
    '/confidentialite': 'Confidentialité',
    '/conditions': 'Conditions',
};

/** Nom d'une page, ou titre du projet ; l'adresse telle quelle à défaut. */
export function pageLabel(path, projects) {
    const slug = path.match(/^\/projects\/([^/?#]+)\/?$/)?.[1];
    return PAGES[path] || projects.find((p) => p.slug === slug)?.title || path;
}
