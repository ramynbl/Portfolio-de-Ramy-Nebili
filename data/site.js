// Réglages globaux du site. Futur document CMS « siteSettings ».
export const site = {
    name: 'Ramy Nebili',
    url: 'https://ramynebili.fr',
    title: 'Ramy Nebili, chef de projet digital, produit et IA',
    description:
        'Ramy Nebili, chef de projet digital, produit et IA à Paris. Disponible immédiatement en alternance, ou en freelance pour votre site web et son UX.',
    // Indicatif pour Google (qui ignore cette balise) ; utile pour les autres moteurs.
    // Cibles choisies par Ramy : alternance chef de projet digital, chef de projet IA et automatisation,
    // freelance site web et UX, son nom.
    keywords: [
        'Ramy Nebili',
        'chef de projet digital',
        'alternance chef de projet digital',
        'alternance chef de projet digital Paris',
        'alternant chef de projet web',
        'chef de projet IA',
        'automatisation IA',
        'IA agentique',
        'chef de projet produit',
        'freelance site web Paris',
        'création site web freelance',
        'UX UI design',
        'HETIC',
        'Paris',
        'disponible immédiatement',
    ],
    // Code donné par Google Search Console (méthode « Balise HTML ») : seulement la valeur de content="…".
    googleVerification: 'ZqgWzeh8pgevoJcOqg4puQEEXkToJ_ZJngHVQoYnMTA',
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
