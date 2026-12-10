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
    availability: 'Disponible immédiatement pour une alternance de 2 ans, rythme 1 semaine école et 3 semaines entreprise.',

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
        rhythm: '1 semaine école, 3 semaines entreprise',
        start: 'Immédiat',
        duration: '2 ans (2026 à 2028)',
        searching: 'Alternance en gestion de projet digital, produit et IA',
        // Ce que couvre le programme, affiché en chips sur la page À propos
        program: [
            'SEO', 'SEA', 'Social Ads', 'Growth marketing', 'Lead acquisition',
            'Digital analytics', 'Plan de mesure', 'CRO', 'Data visualisation',
            'Branding', 'Content marketing', 'Copywriting',
            'Design system', 'Prototypage', 'Test utilisateur',
            'CRM', 'Marketing automation', 'No-code', 'Gestion de projet agile', 'RGPD',
        ],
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
        role: 'Ramy Nebili, chef de projet digital.',
        services: ['Sites web', 'Acquisition et SEO', 'UX', 'Stratégie'],
        availability: 'Disponible immédiatement, en alternance ou en mission.',
        ctas: [
            { label: 'Me recruter en alternance', href: '/contact?pour=recrutement', variant: 'primary' },
            { label: 'Lancer un projet', href: '/contact?pour=projet', variant: 'secondary' },
        ],
    },

    // Teaser « À propos » de la home.
    about: {
        // Manifeste de la home : les segments marqués `mark` reçoivent
        // le surlignage en aplat de la couleur de marque.
        manifesto: [
            { text: 'Un site à refaire, des visites qui ne viennent pas ? Je m\'occupe de tout : l\'' },
            { text: 'audit', mark: true },
            { text: ', la maquette, la ' },
            { text: 'mise en ligne', mark: true },
            { text: ', puis l\'' },
            { text: 'acquisition', mark: true },
            { text: '. Avant le web, j\'ai passé huit ans en relation client. J\'en ai gardé l\'habitude de parler budget avant de parler design.' },
        ],
        milestones: [
            { year: '2013', title: 'Graphiste en alternance', detail: 'Gobelins' },
            { year: '2016', title: 'Relation client et gestion', detail: 'Attijariwafa Bank, Zara, Copytop' },
            { year: '2025', title: 'Bachelor Webmarketing & UX', detail: 'HETIC' },
            { year: '2026', title: 'Chef de projet UX/UI', detail: 'Freelance' },
        ],
    },

    // Chiffres du bloc « En bref » de la page À propos.
    // ⚠️ À confirmer avec Ramy : valeurs déduites du CV.
    facts: [
        { value: '2 ans', label: 'd\'alternance à pourvoir', detail: 'disponible immédiatement' },
        { value: '10 ans', label: 'de culture graphique', detail: 'depuis les Gobelins' },
        { value: 'Paris', label: 'et Île-de-France', detail: 'mobile sur site' },
    ],

    // Ce que Ramy apporte, 3 blocs sur la page À propos.
    strengths: [
        {
            icon: 'design',
            title: 'Un œil graphique',
            text: 'Formé à la production graphique aux Gobelins. Je sais lire une maquette, tenir une charte et produire moi-même les visuels d\'une campagne.',
        },
        {
            icon: 'client',
            title: 'Le sens du client',
            text: 'Huit ans de terrain commercial et de management. Je cadre un besoin, je défends une recommandation et je tiens un délai sans qu\'on me relance.',
        },
        {
            icon: 'data',
            title: 'La culture web et data',
            text: 'J\'intègre, je déploie et je mesure. Analytics, plan de mesure et CRO pour que les décisions reposent sur des chiffres, pas sur des intuitions.',
        },
    ],

    // Contact : final de la home et page /contact.
    contact: {
        // Final de la home, sur l'aplat de marque
        title: 'On en parle ?',
        availability: 'Disponible immédiatement, en alternance ou en mission.',
        links: [
            { label: 'Me recruter', detail: 'En alternance, 3 semaines sur 4 en entreprise', href: '/contact?pour=recrutement' },
            { label: 'Lancer un projet', detail: 'Du cadrage à la mise en ligne', href: '/contact?pour=projet' },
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

    // Parcours : expériences et formations mêlées, du plus récent au plus ancien.
    // `kind` pilote la puce de la timeline, `tags` les libellés colorés.
    timeline: [
        {
            period: 'Oct. 2026 à 2028',
            title: 'Bachelor Webmarketing & UX',
            org: 'HETIC, Paris',
            kind: 'formation',
            tags: ['Marketing', 'UX'],
            text: 'Titre RNCP Chef de projet digital. Acquisition, analytics, branding, design system et gestion de projet, en alternance.',
            current: true,
        },
        {
            period: 'Depuis 2026',
            title: 'Chargé de projet UX/UI',
            org: 'Freelance, client du secteur défense',
            kind: 'experience',
            tags: ['UX', 'Design', 'Web'],
            text: 'Audit de l\'existant, refonte graphique, design system sur Figma, prototypage et intégration front. Relation client gérée en autonomie, du cadrage aux livrables.',
            current: true,
        },
        {
            period: '2025 à 2026',
            title: 'Première année à HETIC',
            org: 'HETIC, Paris',
            kind: 'formation',
            tags: ['Web', 'Design'],
            text: 'Tronc commun : intégration web, design d\'interface, gestion de projet et premiers pas en data.',
        },
        {
            period: '2021 à 2024',
            title: 'Commercial',
            org: 'Copytop',
            kind: 'experience',
            tags: ['Commercial'],
            text: 'Prospection, suivi et fidélisation d\'un portefeuille client. Optimisation du suivi via le CRM Cegid. Coordination d\'événements internes.',
        },
        {
            period: '2018 à 2021',
            title: 'Responsable adjoint des stocks',
            org: 'Zara',
            kind: 'experience',
            tags: ['Gestion', 'Commercial'],
            text: 'Encadrement et formation d\'équipe, supervision des stocks, analyse des ventes et optimisation du merchandising.',
        },
        {
            period: '2016 à 2018',
            title: 'Contrôle de gestion',
            org: 'Attijariwafa Bank',
            kind: 'experience',
            tags: ['Gestion'],
            text: 'Suivi budgétaire, reporting, conformité des dossiers clients et suivi via CRM.',
        },
        {
            period: '2013 à 2016',
            title: 'Graphiste en alternance',
            org: 'De l\'autre côté du Périph',
            kind: 'experience',
            tags: ['Design'],
            text: 'Communication interne et externe, conception de la maquette du site dacp.fr, projets culturels et refonte du site.',
        },
        {
            period: '2013 à 2016',
            title: 'Bac Pro Production Graphique',
            org: 'Gobelins, l\'école de l\'image',
            kind: 'formation',
            tags: ['Design'],
            text: 'Chaîne graphique, mise en page et production print et web.',
        },
    ],

    // Côté perso, page À propos.
    personal: [
        {
            icon: 'users',
            title: 'Vie associative',
            text: 'Responsable événementiel au BDE d\'HETIC, membre de Magn\'hetic et d\'HETIC Alumni.',
        },
        {
            icon: 'film',
            title: 'Passions',
            text: 'Cinéma, séries, mangas. Et je dessinais beaucoup avant de passer au pixel.',
        },
        {
            icon: 'smile',
            title: 'Fun fact',
            text: 'Malgré toute cette organisation, je ne sais toujours pas faire mes lacets.',
        },
    ],

    images: {
        avatar: '/image/avatar-2.webp',
        portrait: '/image/photo-1.webp',
        heroPortrait: '/portrait/ramy-casquette-1.webp',
        contactPortrait: '/portrait/ramy-casquette.webp',
        miniature: '/image/ramy-miniature.jpeg',
    },
};
