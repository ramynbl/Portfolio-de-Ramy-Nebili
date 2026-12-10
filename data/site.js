// Réglages globaux du site. Futur document CMS « siteSettings ».
export const site = {
    name: 'Ramy Nebili',
    url: 'https://ramynebili.fr',
    title: 'Ramy Nebili, chef de projet digital',
    description:
        'Chef de projet digital à Paris : sites web, acquisition et SEO, UX et stratégie. Disponible immédiatement, en alternance ou en mission.',
    keywords: [
        'Ramy Nebili',
        'alternance marketing digital',
        'alternant marketing digital Paris',
        'chef de projet digital',
        'webmarketing',
        'SEO', 'SEA', 'Google Analytics', 'Google Tag Manager',
        'growth marketing', 'traffic manager',
        'UX design', 'design system', 'audit de site', 'benchmark concurrentiel',
        'Webflow', 'no-code',
        'HETIC', 'Bachelor Webmarketing & UX',
        'Paris', 'disponible immédiatement',
    ],
    nav: [
        { label: 'Accueil', href: '/' },
        { label: 'À propos', href: '/about' },
        { label: 'Projets', href: '/projects' },
        { label: 'Compétences', href: '/#skills' },
        { label: 'Contact', href: '/contact' },
    ],
    // Ancres observées sur la home pour la sidebar à points (id de section → lien)
    sidebarAnchors: [
        { id: 'home', label: 'Accueil', href: '/#home' },
        { id: 'about', label: 'À propos', href: '/#about' },
        { id: 'projects', label: 'Projets', href: '/#projects' },
        { id: 'skills', label: 'Compétences', href: '/#skills' },
        { id: 'contact', label: 'Contact', href: '/#contact' },
    ],
};
