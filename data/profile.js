// Identité, formation, réseaux, CV et textes du site.
// Futur document CMS « profile ».
//
// ⚠️ Un seul endroit pour LinkedIn / GitHub / email : tout le site lit ici.
// ⚠️ Règle de rédaction : aucun tiret cadratin. Deux-points, virgules ou parenthèses.
export const profile = {
    firstName: 'Ramy',
    lastName: 'Nebili',
    fullName: 'Ramy Nebili',
    location: 'Paris',
    email: 'ramynebili@gmail.com',

    headline: 'Futur chef de projet digital',
    availability: 'Disponible immédiatement pour une alternance de 2 ans, rythme 2 semaines en entreprise et 1 semaine en formation.',

    socials: {
        linkedin: 'https://www.linkedin.com/in/ramy-nebili/',
        github: 'https://github.com/ramynbl',
    },

    // Lien de prise de rendez-vous (Cal.com / Calendly), null tant qu'il n'existe pas
    booking: null,

    // Formation en cours. Source : calendrier officiel HETIC WM2-3 2026-2027.
    formation: {
        diploma: 'Bachelor Webmarketing & UX',
        school: 'HETIC',
        schoolCity: 'Paris',
        rncp: 'Titre RNCP 42627, Chef de projet digital (niveau 6, Bac+3)',
        rhythm: '2 semaines en entreprise, 1 semaine en formation',
        start: 'Immédiat',
        duration: '2 ans (2026 à 2028)',
        searching: 'Alternance en gestion de projet digital, produit et IA',
    },

    // CV téléchargeables. Le composant de téléchargement lit cette liste.
    cvs: [
        {
            id: 'marketing',
            label: 'CV Marketing',
            target: 'Alternance marketing digital',
            file: '/cv/ramy-nebili-cv-marketing.pdf',
        },
    ],

    // Hero éditorial de la home.
    hero: {
        title: ['Votre web,', 'de l\'idée à la mise en ligne.'],
        role: 'Ramy Nebili, chef de projet digital, produit et IA.',
        services: ['Gestion de projet', 'Produit', 'UX', 'IA'],
        availability: 'Disponible immédiatement, en alternance ou en mission.',
        ctas: [
            { label: 'Voir mes projets', href: '/projects', variant: 'primary' },
            { label: 'Dites-moi tout', href: '/contact', variant: 'secondary' },
        ],
    },

    // Page 404 : la pièce manquante (le R à remettre entre les deux 4).
    notFound: {
        title: 'Cette page n\'est pas au planning.',
        text: 'Erreur 404 : elle n\'existe pas. Il manque d\'ailleurs une pièce ici : glissez le R à sa place.',
        ctas: [
            { label: 'Retour à l\'accueil', href: '/', variant: 'primary' },
            { label: 'Voir mes projets', href: '/projects', variant: 'secondary' },
        ],
        pieceLabel: 'Pièce manquante, le R. Flèches pour le déplacer, Entrée pour le poser à sa place.',
        done: 'Pièce posée. Retour à l\'accueil.',
        doneStill: 'Pièce posée. La page, elle, n\'existe toujours pas.',
    },

    // Teaser « À propos » de la home.
    about: {
        // Manifeste de la home : les segments marqués `mark` reçoivent
        // le surlignage en aplat de la couleur de marque.
        manifesto: [
            { text: 'Avant le web, j\'ai passé huit ans entre gestion et relation client. Aujourd\'hui je cadre le besoin, je tiens le planning et je livre : l\'' },
            { text: 'audit', mark: true },
            { text: ', la ' },
            { text: 'maquette', mark: true },
            { text: ', la ' },
            { text: 'mise en ligne', mark: true },
            { text: '. J\'ai gardé l\'habitude de parler budget avant de parler design.' },
        ],
        milestones: [
            { year: '2013', title: 'Graphiste en alternance', detail: 'De l\'autre côté du Périph' },
            { year: '2016', title: 'Relation client et gestion', detail: 'Attijariwafa Bank, Zara, Copytop' },
            { year: '2025', title: 'Première année', detail: 'HETIC' },
            { year: '2026', title: 'Chef de projet UX/UI', detail: 'Freelance' },
        ],
    },

    // Contact : final de la home et page /contact.
    contact: {
        // Final de la home, sur l'aplat de marque
        title: 'On en parle ?',
        availability: 'Disponible immédiatement, en alternance ou en mission.',
        links: [
            { label: 'Vous recrutez ?', detail: 'En alternance : 2 semaines en entreprise, 1 semaine en formation', href: '/contact?pour=recrutement' },
            { label: 'Vous avez un projet ?', detail: 'Du cadrage à la mise en ligne', href: '/contact?pour=projet' },
        ],
        // Page /contact : deux entrées. `id` sert dans l'adresse (?pour=...).
        question: 'Vous venez pour quoi ?',
        pitch: 'Du cadrage à la mise en ligne, avec l\'IA dans la boucle.',
        entries: [
            { id: 'recrutement', label: 'Je recrute', subject: 'Proposition de recrutement', placeholder: 'Le poste, l\'équipe, la date de début souhaitée.' },
            { id: 'projet', label: 'J\'ai un projet', subject: 'Nouveau projet', placeholder: 'Le besoin, l\'échéance, le budget si vous l\'avez.' },
        ],
        // Liste déroulante « Type de projet »
        projectTypes: ['Site web', 'Produit ou application', 'Automatisation et IA', 'Autre'],
    },

    // Page À propos : ouverture et recherche.
    aboutPage: {
        title: 'Avant les projets web, j\'ai géré des clients, des stocks et des budgets.',
        lead: 'Aujourd\'hui, je suis chef de projet digital, produit et IA.',
        searchCta: { label: 'Dites-moi tout', href: '/contact?pour=recrutement' },
        video: {
            title: 'Mon CV, en vidéo',
            cta: 'Télécharger mon CV',
            src: '/about/cv-video.mp4',
            mobileSrc: '/about/cv-video-mobile.mp4',
            poster: '/about/cv-video-poster.webp',
            label: 'Vidéo CV de Ramy Nebili, une minute',
            // Lue par les lecteurs d'écran : la vidéo n'a pas de voix, tout est écrit à l'image.
            description: 'Vidéo animée d\'une minute, en musique et sans voix. Ramy Nebili s\'y présente et montre ses projets : Focus Defence, STK Architecture, Study Ping, ses plugins et ses automatisations. À la fin, un message : il cherche une alternance en webmarketing et en UX/UI, dès maintenant.',
        },
    },

    // Parcours, dans l'ordre du planning de la page À propos.
    // `from` et `to` placent les barres. Le mois n'est pas connu partout : par
    // convention, une année seule vaut son milieu (2018 → 2018.5).
    // `to: null` : toujours en cours. `kind` : experience (plein) ou formation (contour).
    timeline: [
        {
            from: 2013.5, to: 2016.5, period: '2013 à 2016',
            title: 'Bac Pro Production Graphique',
            org: 'Gobelins, l\'école de l\'image',
            kind: 'formation',
            text: 'J\'y ai appris la chaîne graphique, la mise en page et la production, en print et en web.',
        },
        {
            from: 2013.5, to: 2016.5, period: '2013 à 2016',
            title: 'Graphiste en alternance',
            org: 'De l\'autre côté du Périph',
            kind: 'experience',
            text: 'Je m\'occupais de la communication interne et externe. J\'ai aussi conçu la maquette du site dacp.fr, participé à sa refonte et travaillé sur des projets culturels.',
            lesson: 'Je sais lire une maquette et respecter une charte.',
        },
        {
            from: 2016.5, to: 2018.5, period: '2016 à 2018',
            title: 'Contrôle de gestion',
            org: 'Attijariwafa Bank',
            kind: 'experience',
            text: 'Je suivais les budgets et je préparais le reporting. Je vérifiais aussi la conformité des dossiers clients, suivis dans le CRM.',
            lesson: 'L\'habitude de suivre un budget de près.',
        },
        {
            from: 2018.5, to: 2021.5, period: '2018 à 2021',
            title: 'Responsable adjoint des stocks',
            org: 'Zara',
            kind: 'experience',
            text: 'J\'encadrais et je formais l\'équipe, avec la charge des stocks. J\'analysais aussi les ventes pour ajuster le merchandising.',
            lesson: 'Gérer une équipe et un stock en même temps.',
        },
        {
            from: 2021.5, to: 2024.5, period: '2021 à 2024',
            title: 'Commercial',
            org: 'Copytop',
            kind: 'experience',
            text: 'Je prospectais, puis je suivais mon portefeuille de clients dans la durée. J\'ai amélioré ce suivi dans le CRM Cegid et coordonné des événements internes.',
            lesson: 'Trouver un client, puis le garder.',
        },
        {
            from: 2025.5, to: 2026.5, period: '2025 à 2026',
            title: 'Première année à HETIC',
            org: 'HETIC, Paris',
            kind: 'formation',
            text: 'Une année de tronc commun : intégration web, design d\'interface, gestion de projet, et mes premiers pas en data.',
        },
        {
            from: 2026.5, to: null, period: 'Depuis 2026',
            title: 'Chef de projet UX/UI',
            org: 'Freelance, client du secteur défense',
            kind: 'experience',
            text: 'J\'ai audité le site existant, refait le design, monté un design system sur Figma, puis prototypé et intégré le nouveau site. Je gère la relation client en autonomie.',
            lesson: 'Un premier projet client mené du cadrage aux livrables.',
        },
        {
            from: 2026.76, to: 2028.5, period: 'Oct. 2026 à 2028',
            title: 'Bachelor Webmarketing & UX',
            org: 'HETIC, Paris',
            kind: 'formation',
            text: 'Le bachelor prépare au titre RNCP de chef de projet digital. J\'y travaille l\'acquisition, l\'analytics, le branding, les design systems et la gestion de projet.',
            lesson: 'Le lien entre le produit, l\'UX et l\'acquisition.',
        },
    ],

    // Côté perso, page À propos. Le segment `mark` reçoit l'aplat de marque.
    personal: [
        [{ text: 'À HETIC, je suis responsable événementiel du BDE. On me croise aussi chez Magn\'hetic et HETIC Alumni.' }],
        [{ text: 'Le reste du temps, c\'est cinéma, séries et mangas. Je dessinais beaucoup avant de passer au pixel.' }],
        [{ text: 'Et malgré toute cette organisation, je ne sais toujours pas ' }, { text: 'faire mes lacets', mark: true }, { text: '.' }],
    ],

    images: {
        avatar: '/image/avatar-2.webp',
        portrait: '/portrait/ramy-costume.webp',
        heroPortrait: '/portrait/ramy-jean.webp',
        contactPortrait: '/portrait/ramy-casquette.webp',
        miniature: '/image/ramy-miniature.jpeg',
    },
};
