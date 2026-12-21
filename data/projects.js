/**
 * Projets. Chaque entrée reflète le futur document CMS « project ».
 *
 * Champs :
 *  slug        identifiant d'URL (kebab-case) : /projects/<slug>
 *  kind        'client' | 'product' | 'school' | 'personal'
 *  category    libellé affiché sur les cartes
 *  tagline     une phrase d'accroche
 *  summary     2 à 3 phrases, **gras** autorisé (rendu par <RichText/>)
 *  duration    durée de la mission (optionnel, affichée dans les repères)
 *  team        avec qui (optionnel, affiché dans les repères)
 *  process     étapes de l'audit à la livraison { step, body, media ou visual } ; visual : { type: 'audit' | 'design' | 'prototype' | 'integration' | 'delivery', ... } (composants de StepVisuals)
 *              au scroll (remplace les chapitres quand il existe)
 *  challenges  « Les difficultés », 2 à 3 lignes ; result : « Le résultat »
 *  live        { mobileShot, sound } (sound : la démo fait du bruit, un bouton « Couper le son » la met en pause) : le vrai site (links.live) dans un MacBook et un iPhone ;
 *              mobileShot = capture montrée sous 768 px à la place des iframes
 *  art         la direction artistique (composant ProjectArt) : { title, body, palette: [{ name, hex }],
 *              frame: 'phone' | 'card', items: [{ src, alt, label? }], mascot?, paper?, ink? }.
 *              Pour chaque projet, sauf ceux du bac à sable. Qui a fait la DA : toujours demandé à Ramy
 *  sections    chapitres de la page détail { heading, body } : le contexte,
 *              ce que j'ai fait, les difficultés, le résultat. Chaque chapitre
 *              prend le média de la galerie de même rang
 *  cover       média principal { type: 'video'|'image', src, poster?, alt }
 *  coverMobile média alternatif affiché sous 768 px (optionnel)
 *  showcase    visuel plein écran de la vitrine de la home (optionnel, sinon cover).
 *              Photos de scène générées avec Flow, vraies captures incrustées
 *              (scripts/showcase/composite.py). focus : position horizontale
 *              de l'appareil (0 à 1), gardée dans le cadre sur écran étroit
 *  thumbnail   image pour les petites cartes (carrousel « Autres projets »)
 *  gallery     [{ type, src, poster?, alt, caption?, span: 'full'|'half' }]
 *  featured    affiché dans les grandes cartes de la home
 *  archived    retiré de la home, de /projects et du sitemap.
 *              La page /projects/<slug> reste accessible par lien direct.
 *  order       tri croissant
 *  device      présentation de la home : 'mac' (cadre Mac, plus iPhone si
 *              coverMobile existe) ou 'image' (le visuel est déjà un mockup)
 */
export const projects = [
    {
        slug: 'memories-of-ghibli',
        art: {
            title: 'Un carnet d\'aquarelle',
            body: 'Fond papier, traits noirs, vert prairie et une police manuscrite : le site rappelle les décors peints des films, en version interactive. **La direction artistique est de Guillaume**, je l\'ai aidé à la décliner.',
            paper: '#e9e0db',
            ink: '#000000',
            palette: [
                { name: 'Papier', hex: '#e9e0db' },
                { name: 'Encre', hex: '#000000' },
                { name: 'Prairie', hex: '#8ecc7f' },
                { name: 'Coquelicot', hex: '#e35050' },
                { name: 'Crème', hex: '#fffcf5' },
            ],
            frame: 'card',
            items: [
                { src: '/projects/memories-of-ghibli/etape-anecdotes.webp', alt: 'Une anecdote de film ouverte dans la scène, sur un ordinateur portable' },
                { src: '/projects/memories-of-ghibli/scene.webp', alt: 'La scène 3D : prairie, table de pique-nique et lampadaire au bord de l\'eau' },
                { src: '/projects/memories-of-ghibli/vitrine-appartement.webp', alt: 'Le site ouvert sur un ordinateur posé sur une table en bois, près d\'une fenêtre' },
            ],
        },
        title: 'Memories of Ghibli',
        client: null,
        year: '2026',
        kind: 'school',
        category: 'Projet école',
        duration: 'Environ 2 mois',
        team: 'Groupe de 4',
        tagline: 'Un jeu de mémoire en 3D dans l\'univers des films de Miyazaki.',
        seo: { title: 'Memories of Ghibli, jeu de mémoire 3D', description: 'Jeu de mémoire en 3D dans l\'univers de Miyazaki. Interface, progression, quiz et API TMDB par Ramy Nebili.' },
        summary:
            'Des objets des films de Miyazaki sont cachés dans une scène en 3D : on les trouve, on devine leur film, on débloque une anecdote. Un projet HETIC à quatre, où j\'ai porté l\'**interface et le HUD**, le **système de progression** et l\'**intégration du quiz et de l\'API TMDB**.',
        role: 'Interface et HUD, progression et gamification, quiz et API TMDB, modèles 3D générés',
        services: ['Interface et HUD', 'Gamification', 'Intégration d\'API', 'Modèles 3D'],
        sections: [],
        tools: ['Three.js', 'JavaScript', 'GSAP', 'Vite', 'API TMDB', 'Tripo', 'Figma'],
        live: { devices: ['macbook'], note: 'Cliquez sur l\'écran pour jouer ici', sound: true, mobileShot: '/projects/memories-of-ghibli/scene.webp', posters: { macbook: '/projects/memories-of-ghibli/scene.webp' } },
        process: [
            {
                step: 'Le monde et ses modèles 3D',
                body: 'Un avatar, un pseudo, un court poème, et l\'on entre dans une falaise face à la mer, construite en **Three.js** par Guillaume, où se cachent **32 objets** tirés des films. Une partie des modèles vient de **Sketchfab**, l\'autre a été **générée avec Tripo** puis adaptée : j\'ai généré une partie de ces modèles et je les ai intégrés dans la scène.',
                visual: {
                    type: 'scene-video',
                    src: '/projects/memories-of-ghibli/etape-monde.mp4',
                    poster: '/projects/memories-of-ghibli/etape-monde.webp',
                    alt: 'Vidéo du jeu : création du profil, puis la scène en 3D, les objets au survol et la caméra qui tourne',
                    notesLeft: true,
                    notes: [
                        { name: 'Récupérés', role: '27 modèles Sketchfab, sous licence CC BY 4.0' },
                        { name: 'Générés', role: 'Avec Tripo, puis adaptés à la scène' },
                        { name: 'Optimisés', role: 'Dans Blender : géométrie divisée par six' },
                    ],
                },
            },
            {
                step: 'Les données TMDB',
                body: 'Chaque objet porte l\'**identifiant TMDB** de son film. J\'ai branché l\'**API TMDB** : une route Express demande la fiche et les vidéos du film, **en français**, et le HUD en tire l\'affiche, l\'année, la note, le synopsis et la bande-annonce. Pour la mise en ligne, ces données ont été **figées dans le code** : le jeu tourne sans serveur.',
                visual: {
                    type: 'scene-video',
                    src: '/projects/memories-of-ghibli/etape-tmdb.mp4',
                    poster: '/projects/memories-of-ghibli/etape-tmdb.webp',
                    alt: 'Vidéo du jeu : les fiches de quatre films s\'affichent, avec affiche, note, synopsis et bande-annonce',
                    notes: [
                        { name: 'filmTmdbId: 128', code: true, role: 'L\'objet trouvé pointe vers son film' },
                        { name: '/movie/128', code: true, role: 'Titre, année, note et synopsis, en français' },
                        { name: '/movie/128/videos', code: true, role: 'La bande-annonce' },
                        { name: 'La fiche', role: 'Affiche, note sur 10 et lien vers la bande-annonce' },
                    ],
                },
            },
            {
                step: 'Les anecdotes',
                body: 'Cliquer un objet ouvre le quiz : dans quel film apparaît-il ? Trois réponses, et l\'erreur se voit tout de suite. La bonne réponse **récompense** le joueur : une **anecdote** sur le film, sa fiche TMDB, puis une notification de trophée et le compteur qui avance. Le tout dans un **HUD** léger, en JavaScript sans framework, qui ne cache jamais la scène.',
                visual: {
                    type: 'scene-video',
                    src: '/projects/memories-of-ghibli/etape-anecdotes.mp4',
                    poster: '/projects/memories-of-ghibli/etape-anecdotes.webp',
                    alt: 'Vidéo du jeu : un objet cliqué, une mauvaise puis une bonne réponse, l\'anecdote et le trophée',
                },
            },
            {
                step: 'La progression',
                body: 'Chaque souvenir retrouvé compte. **Tous les cinq souvenirs, un palier** débloque une récompense : la musique d\'ambiance, un nouvel avatar, un badge sous le pseudo, un thème pour l\'interface. À 32, la mémoire est restaurée.',
                visual: {
                    type: 'milestones',
                    total: 32,
                    rewards: [
                        { at: 5, label: 'Musique d\'ambiance', icon: '/projects/memories-of-ghibli/musique.svg' },
                        { at: 10, label: 'Nouvel avatar', icon: '/projects/memories-of-ghibli/deguise.svg' },
                        { at: 15, label: 'Titre et badge', icon: '/projects/memories-of-ghibli/medaille.svg' },
                        { at: 20, label: 'Thème de l\'interface', icon: '/projects/memories-of-ghibli/interface.svg' },
                        { at: 32, label: 'Mémoire restaurée', icon: '/projects/memories-of-ghibli/happy.svg' },
                    ],
                },
            },
        ],
        challenges: 'Garder une interface **lisible sans cacher la scène**, et faire tenir toute la progression **sans compte ni serveur** : tout vit dans le navigateur. Un compte avec base de données était prévu, mis de côté pour la mise en ligne.',
        result: 'Un jeu **en ligne et jouable de bout en bout**, de la création du profil à la mémoire restaurée.',
        story: {
            processHeading: 'Du profil à la mémoire restaurée',
            team: {
                title: 'L\'équipe',
                members: [
                    { name: 'Ramy', role: 'Interface et HUD, progression et gamification, quiz et API TMDB, modèles 3D générés', me: true },
                    { name: 'Guillaume', role: 'Direction artistique, chef d\'équipe, scène 3D et optimisation des modèles' },
                    { name: 'Karen', role: 'Optimisation GPU, instancing et BVH' },
                    { name: 'Nassim', role: 'Gameplay, interactions et données' },
                ],
                note: 'Projet étudiant non commercial, inspiré des films de Hayao Miyazaki, sans lien avec le Studio Ghibli.',
                link: { href: 'https://guillaumezhu.com/projects/memories-of-ghibli/credits/', label: 'Crédits et licences complets' },
            },
        },
        cover: { type: 'image', src: '/projects/memories-of-ghibli/vitrine-appartement.webp', alt: 'Memories of Ghibli affiché sur un ordinateur portable, sur un bureau en bois près d\'une fenêtre' },
        showcase: { type: 'image', src: '/projects/memories-of-ghibli/vitrine-appartement.webp', focus: 0.66, alt: 'Memories of Ghibli affiché sur un ordinateur portable, sur un bureau en bois près d\'une fenêtre' },
        coverMobile: null,
        thumbnail: { src: '/projects/memories-of-ghibli/vitrine-appartement.webp', alt: 'Memories of Ghibli' },
        gallery: [],
        links: { live: 'https://memories-of-ghibli.netlify.app/', github: 'https://github.com/guillaume-zhu/memories-of-ghibli' },
        featured: true,
        archived: false,
        order: 0,
        theme: { accent: '#4f8a3c' },
        orientation: 'right',
    },

    {
        slug: 'focus-defense',
        art: {
            title: 'Sobre, pour rassurer',
            body: 'Beaucoup d\'air, peu d\'effets, la prune de la charte du client et des typos nettes (Inter, Plus Jakarta Sans). **J\'ai construit la direction artistique de la refonte** à partir de la charte du client.',
            paper: '#2e0f2a',
            ink: '#ffffff',
            palette: [
                { name: 'Prune', hex: '#491642' },
                { name: 'Prune profonde', hex: '#2e0f2a' },
                { name: 'Bouton', hex: '#632d59' },
                { name: 'Encre', hex: '#1a1c1c' },
                { name: 'Gris', hex: '#736e73' },
                { name: 'Blanc', hex: '#ffffff' },
            ],
            items: [
                { src: '/projects/focus-defense/figma-mobile-2.webp', alt: 'Maquette mobile : présentation de l\'executive search et avis clients' },
                { src: '/projects/focus-defense/figma-mobile-1.webp', alt: 'Maquette mobile de l\'accueil : titre, chiffres clés et photo' },
                { src: '/projects/focus-defense/figma-mobile-3.webp', alt: 'Maquette mobile des actualités' },
            ],
        },
        title: 'Focus Defence',
        client: 'Focus Defence, cabinet d\'executive search',
        year: '2026',
        kind: 'client',
        category: 'Mission freelance',
        tagline: 'Refonte complète d\'un site d\'executive search, de l\'audit à la mise en ligne.',
        seo: { title: 'Focus Defence, refonte de site et UX', description: 'Refonte complète d\'un site d\'executive search, de l\'audit à la mise en ligne. Audit UX/UI, direction artistique et relation client par Ramy Nebili.' },
        summary:
            '**Audit de l\'existant**, **refonte graphique** et **design system** sur Figma, prototype validé par le client, puis intégration du nouveau site avec un **CMS** pour qu\'il publie ses contenus sans développeur. Site **bilingue** allemand et anglais, 24 pages.',
        role: 'Audit UX/UI, direction artistique, intégration, relation client',
        services: ['Audit UX/UI', 'Refonte graphique', 'Design system', 'Prototypage', 'Intégration', 'CMS'],
        duration: 'Plus de 3 mois',
        team: 'En binôme avec un chargé de contenu',
        process: [
            {
                step: 'Audit',
                body: 'L\'ancien site, 24 pages statiques, ne bougeait plus sans développeur et ne montrait pas le niveau du cabinet. Je l\'ai audité page par page avant de dessiner quoi que ce soit.',
                visual: { type: 'audit', pages: 24 },
            },
            {
                step: 'Design',
                body: 'Refonte graphique et **design system** sur Figma : couleurs, typographies, composants, pour toutes les pages.',
                visual: {
                    type: 'design',
                    slides: ['start-0', 'angebot-1', 'aktuelles-0', 'start-3', 'kontakt-0', 'angebot-0', 'start-1', 'aktuelles-1', 'ueber-0', 'start-4', 'kontakt-1', 'angebot-2'].map((n) => `/projects/focus-defense/slide-${n}.webp`),
                    phones: [1, 2, 3].map((n) => `/projects/focus-defense/figma-mobile-${n}.webp`),
                },
            },
            {
                step: 'Prototype',
                body: 'Un **prototype interactif**, version ordinateur et mobile, validé par le client avant la première ligne de code.',
                visual: { type: 'prototype', src: '/projects/focus-defense/page-mobile.webp' },
            },
            {
                step: 'Intégration',
                body: 'Intégration du site et connexion au **CMS**, en allemand et en anglais.',
                visual: { type: 'integration', before: '/projects/focus-defense/compare-figma.webp', after: '/projects/focus-defense/compare-live.webp' },
            },
            {
                step: 'Livraison',
                body: 'Mise en ligne, et un client qui publie seul ses actualités et ses articles.',
                visual: { type: 'delivery', src: '/projects/focus-defense/delivery.webp', text: 'Un site bilingue que le client met à jour seul.' },
            },
        ],
        challenges: 'Un **secteur sensible** : rester sobre et crédible, ne montrer que ce que le cabinet peut afficher, avec des photos de matériel utilisées avec l\'accord des industriels. Et des **validations client** en plusieurs allers-retours.',
        result: 'Un site **bilingue**, allemand et anglais, que le client administre seul : il publie ses actualités et ses articles sans passer par un développeur.',
        live: { mobileShot: '/projects/focus-defense/mobile-1.webp', posters: { macbook: '/projects/focus-defense/cover.webp', iphone: '/projects/focus-defense/mobile-1.webp' } },
        tools: ['Figma', 'Design system', 'Audit UX', 'Next.js', 'Sanity', 'CSS Modules', 'Docker'],
        cover: { type: 'image', src: '/projects/focus-defense/cover.webp', alt: 'Page d\'accueil du site Focus Defence' },
        showcase: { type: 'image', src: '/projects/focus-defense/showcase.webp', focus: 0.62, alt: 'Le site Focus Defence affiché sur un ordinateur portable, dans un bureau face à un port' },
        coverMobile: null,
        thumbnail: { src: '/projects/focus-defense/cover.webp', alt: 'Focus Defence' },
        gallery: [],
        links: { live: 'https://new.focus-defence.de/', github: null },
        featured: true,
        archived: false,
        order: 5,
        theme: { accent: '#7B2D5E' },
        orientation: 'left',
    },

    {
        slug: 'wiki-learn',
        title: 'Wiki.Learn',
        client: null,
        year: '2026',
        kind: 'school',
        category: 'Projet école',
        duration: 'Hackathon de 72 h',
        team: 'Groupe de 5',
        tagline: 'Rendre Wikipédia aussi addictif qu\'un jeu.',
        seo: { title: 'Wiki.Learn, jeu d\'apprentissage gamifié', description: 'Rendre Wikipédia aussi addictif qu\'un jeu. Direction artistique, design, gamification et développement par Ramy Nebili.' },
        summary:
            'Un hackathon de 72 h et un brief : « Et si Wikipédia était un jeu ? ». J\'ai porté la **direction artistique**, le **concept de jeu** et la **gamification**, et participé au **développement React**. Le projet a obtenu la **meilleure note de la promo**.',
        role: 'Direction artistique, design, concept de jeu et gamification, développement',
        services: ['Direction artistique', 'UI design', 'Gamification', 'Développement'],
        sections: [],
        tools: ['Figma', 'Illustrator', 'Next.js', 'React', 'CSS Modules', 'Zustand', 'Framer Motion'],
        cover: { type: 'video', src: '/image/wiki-learn.mp4', poster: null, alt: 'Aperçu animé de Wiki.Learn' },
        showcase: { type: 'image', src: '/projects/wiki-learn/showcase.webp', focus: 0.68, alt: 'Wiki.Learn affiché sur un téléphone tenu en main, dans une bibliothèque' },
        coverMobile: { type: 'image', src: '/image/wiki-learn-mobile.webp', alt: 'Wiki.Learn sur mobile' },
        thumbnail: { src: '/image/wiki-learn-mobile.webp', alt: 'Wiki.Learn' },
        gallery: [],
        links: { live: 'https://wiki-learn.vercel.app/', github: 'https://github.com/ramynbl/wiki-learn' },
        // App mobile : on joue au vrai jeu dans un iPhone, sur la page.
        live: { devices: ['iphone'], note: 'Cliquez sur l\'écran pour jouer ici', mobileShot: '/projects/wiki-learn/ecran-accueil.webp', posters: { iphone: '/projects/wiki-learn/ecran-accueil.webp' } },
        // Récit sur mesure (composant ProjectStory) à la place de la séquence audit > livraison.
        process: [
            {
                step: 'Concept',
                body: 'Une boucle courte, jouable en quelques minutes : choisir un thème, lire cinq cartes de cours, répondre au quiz, gagner des pages, remporter un livre. **Une erreur fait recommencer la question**, jusqu\'à trouver.',
                visual: {
                    type: 'loop',
                    steps: [
                        { label: 'Choisir un thème', shot: '/projects/wiki-learn/ecran-themes.webp' },
                        { label: 'Lire cinq cartes', shot: '/projects/wiki-learn/ecran-cours-1.webp' },
                        { label: 'Répondre au quiz', shot: '/projects/wiki-learn/ecran-quiz-bonne.webp' },
                        { label: 'Gagner des pages', shot: '/projects/wiki-learn/ecran-pages.webp' },
                        { label: 'Remporter un livre', shot: '/projects/wiki-learn/ecran-livre.webp' },
                    ],
                },
            },
            {
                step: 'Design',
                body: 'À partir de la DA, **Mina et Juliana ont décliné les écrans** : le cours en cartes, le quiz en quatre réponses, les écrans de victoire. Faites défiler pour les voir.',
                visual: {
                    type: 'carousel',
                    shots: [
                        { src: '/projects/wiki-learn/ecran-intro.webp', alt: 'Intro en pixel art dans une bibliothèque', caption: 'L\'intro' },
                        { src: '/projects/wiki-learn/ecran-themes.webp', alt: 'Choix du thème', caption: 'Les thèmes' },
                        { src: '/projects/wiki-learn/ecran-cours-3.webp', alt: 'Carte de cours sur l\'effet spaghetti', caption: 'Une carte de cours' },
                        { src: '/projects/wiki-learn/ecran-quiz.webp', alt: 'Question du quiz', caption: 'La question' },
                        { src: '/projects/wiki-learn/ecran-quiz-erreur.webp', alt: 'Mauvaise réponse en rouge', caption: 'Une erreur : on recommence' },
                        { src: '/projects/wiki-learn/ecran-quiz-bonne.webp', alt: 'Bonne réponse en vert', caption: 'La bonne réponse' },
                        { src: '/projects/wiki-learn/ecran-livre.webp', alt: 'Livre remporté', caption: 'Le livre remporté' },
                        { src: '/projects/wiki-learn/ecran-fin.webp', alt: 'Fin de la leçon', caption: 'La fin de la leçon' },
                    ],
                },
            },
            {
                step: 'Gamification',
                body: 'Des **pages au lieu de points** : c\'est l\'XP du jeu. On en gagne à chaque leçon réussie, et au bout d\'un certain nombre on remporte un livre, l\'équivalent d\'un niveau. La boucle tourne pendant la partie, sans sauvegarde pour l\'instant.',
                visual: {
                    type: 'pages',
                    page: '/projects/wiki-learn/icone-pages.webp',
                    book: '/projects/wiki-learn/icone-livre.webp',
                    burst: '/projects/wiki-learn/explosion.webp',
                    counter: '+5 pages, un livre de plus',
                },
            },
            {
                step: 'Développement',
                body: 'Une app **React**, imposée par le brief, avec Zustand pour l\'état de la partie et Framer Motion pour les animations. Chaque écran est découpé en composants réutilisables, comme ici celui du quiz.',
                visual: {
                    type: 'components',
                    shot: '/projects/wiki-learn/ecran-quiz.webp',
                    parts: [
                        { name: 'ProgressBar', role: 'L\'avancée dans la leçon', box: [14, 94, 362, 28] },
                        { name: 'Quiz', role: 'La question et son image', box: [16, 132, 358, 190] },
                        { name: 'AnswerButton', role: 'Quatre réponses, en vert ou en rouge au clic', box: [18, 389, 354, 414] },
                    ],
                },
            },
        ],
        challenges: '**72 heures** pour un jeu complet, à cinq. La gamification est arrivée tard dans le code, et personne n\'a pu tester l\'app avec de vrais joueurs. Avec du recul, je brancherais aussi l\'API Wikipédia dès le début.',
        result: '**La meilleure note de la promo**, avec les félicitations. Un jeu jouable de bout en bout et en ligne, sans sauvegarde pour l\'instant.',
        story: {
            processHeading: 'Du brief au jeu',
            art: {
                title: 'Cartoon, pour dédramatiser',
                body: 'Contours épais, beige papier, icônes rondes et une Terre qui sourit en mascotte : le ton d\'un jeu mobile, loin de l\'image austère d\'une encyclopédie. L\'intro passe en pixel art dans une bibliothèque, l\'accueil dans l\'espace. **J\'ai créé le logo et la direction artistique**, Mina et Juliana ont décliné les écrans.',
                palette: [
                    { name: 'Papier', hex: '#e6d5c3' },
                    { name: 'Carte', hex: '#f7efe3' },
                    { name: 'Encre', hex: '#141414' },
                    { name: 'Ciel', hex: '#7cc0ee' },
                    { name: 'Bonne réponse', hex: '#8fce7f' },
                    { name: 'Erreur', hex: '#e05252' },
                ],
                phones: [
                    { src: '/projects/wiki-learn/ecran-intro.webp', alt: 'Intro en pixel art dans une bibliothèque', label: 'L\'intro' },
                    { src: '/projects/wiki-learn/ecran-accueil.webp', alt: 'Accueil de Wiki.Learn dans l\'espace', label: 'L\'accueil' },
                    { src: '/projects/wiki-learn/ecran-cours-2.webp', alt: 'Carte de cours au style cartoon', label: 'Le jeu' },
                ],
                mascot: '/projects/wiki-learn/mascotte.webp',
            },
            roadmap: {
                title: 'La suite, conçue mais pas encore codée',
                body: 'Pensé pendant les 72 h, pas encore développé. Il manque aussi **un compte**, pour garder ses pages d\'une partie à l\'autre.',
                items: [
                    { kind: 'streak', title: 'Série de jours', text: 'Un compteur de jours d\'affilée, pour revenir chaque jour.', big: '5', small: 'jours d\'affilée' },
                    { kind: 'badges', title: 'Badges et trophées', text: 'Des récompenses à collectionner au fil des livres.', icon: '/projects/wiki-learn/icone-livre.webp' },
                    { kind: 'duel', title: 'Défis et classement', text: 'Un défi du jour, des quiz entre amis et un classement.', icon: '/projects/wiki-learn/mascotte.webp', small: 'Défi du jour' },
                    { kind: 'wiki', title: 'Wikipédia en direct', text: 'Des cours tirés des vrais articles grâce à l\'API, au-delà des données préparées.', small: 'Nouveau cours' },
                ],
            },
            team: {
                title: 'L\'équipe',
                members: [
                    { name: 'Ramy', role: 'Direction artistique, design, stratégie, gamification, développement', me: true },
                    { name: 'Mina', role: 'Design' },
                    { name: 'Juliana', role: 'Design' },
                    { name: 'Noé', role: 'Chef de groupe, son' },
                    { name: 'Douglas', role: 'Écriture des cours et de l\'interface' },
                ],
            },
        },
        featured: false,
        archived: false,
        order: 10,
        theme: { accent: '#4facfe' },
        orientation: 'right',
    },

    {
        slug: 'arktic',
        art: {
            title: 'Le froid du sommet',
            body: 'Arktic, c\'est Arkose, le bar d\'escalade où l\'asso se retrouvait, croisé avec HETIC. D\'où le froid : deux bleus francs, du marine au glacier, pour rappeler l\'ascension et la montagne, et une typo géométrique, simple à tenir pour une asso qui fait vivre son site seule. **J\'ai fait la direction artistique.**',
            paper: '#e8f3fa',
            ink: '#07378c',
            palette: [
                { name: 'Marine', hex: '#07378c' },
                { name: 'Glacier', hex: '#0a91cc' },
                { name: 'Abysse', hex: '#0a5a8a' },
                { name: 'Neige', hex: '#ffffff' },
            ],
            items: [
                { src: '/projects/arktic/site-mobile.webp', alt: 'Le site Arktic sur téléphone : accueil' },
                { src: '/projects/arktic/inscription-mobile.webp', alt: 'Le formulaire d\'inscription à une session d\'escalade, sur téléphone' },
            ],
        },
        title: 'Arktic',
        client: 'association Arktic',
        year: '2026',
        duration: '5 semaines',
        team: 'Groupe de 5',
        kind: 'client',
        category: 'Projet communauté HETIC',
        tagline: 'Une vitrine et un outil d\'inscription pour une association sportive.',
        seo: { title: 'Arktic, site et inscriptions d\'une association', description: 'Vitrine et outil d\'inscription pour une association sportive. Design, développement et admin par Ramy Nebili.' },
        summary:
            'Le site d\'**Arktic**, une association étudiante qui mêle code et escalade. Avant, les inscriptions se faisaient **à la main**, dans les messages. Le site les prend en ligne, avec une **jauge de places**, un espace admin et un contenu que l\'asso met à jour seule. Résultat : **au moins cinq sessions complètes**.',
        role: 'Design, développement, inscriptions et admin, mise en ligne',
        services: ['Site vitrine', 'Inscriptions en ligne', 'Espace admin', 'Mise en ligne'],
        sections: [],
        tools: ['React', 'TypeScript', 'Tailwind CSS', 'tRPC', 'MySQL', 'Drizzle', 'Sanity', 'Railway'],
        live: {
            shots: { macbook: '/projects/arktic/site-ordinateur.webp', iphone: '/projects/arktic/site-mobile.webp' },
            note: 'Survolez un écran pour faire défiler le site',
        },
        process: [
            {
                step: 'Le problème',
                body: 'Les inscriptions aux sessions d\'escalade se faisaient **à la main**, dans les messages : impossible de savoir combien de places restaient, et il fallait recompter à chaque fois.',
                visual: {
                    type: 'chat',
                    messages: ['Je viens ce soir !', '+1 pour moi', 'Il reste de la place ?', 'On est combien du coup ?', 'Je ramène un pote', 'Je peux plus finalement', 'Qui a la liste ?', '+1', 'Ça commence à quelle heure ?'],
                },
            },
            {
                step: 'L\'inscription',
                body: 'Un **formulaire d\'inscription** avec une jauge des places restantes, qui se remplit en direct. Une fois la session complète, plus personne ne peut s\'inscrire.',
                visual: { type: 'gauge', shot: '/projects/arktic/inscription-mobile.webp', max: 15 },
            },
            {
                step: 'L\'admin',
                body: 'Un **espace admin** protégé par mot de passe : l\'asso voit la liste des inscrits, en supprime, et l\'**exporte en CSV** pour le jour de la session.',
                visual: { type: 'admin', rows: 6 },
            },
            {
                step: 'Le contenu à jour',
                body: 'Avec **Sanity**, l\'asso change elle-même la date du prochain événement et les photos de la galerie, sans toucher au code. J\'ai rédigé un tuto pour qu\'elle soit autonome.',
                visual: { type: 'cms', before: 'Mardi 3 mars 2026', after: 'Mardi 17 mars 2026', place: 'Arkose Montreuil' },
            },
            {
                step: 'Mise en ligne',
                body: 'Mis en ligne sur **Railway**, avec la base MySQL et ses migrations lancées au démarrage. Le site a servi pour de vraies sessions d\'escalade, sur ordinateur comme sur téléphone.',
                visual: { type: 'delivery', src: '/projects/arktic/delivery.webp', text: 'Une asso qui fait vivre son site seule.' },
            },
        ],
        challenges: 'Rendre l\'**asso autonome** : qu\'elle change les dates, les photos et gère ses inscrits seule, sans me demander. D\'où Sanity pour le contenu, un espace admin simple et un tuto écrit pour l\'équipe.',
        result: '**Au moins cinq sessions complètes**, avec des inscriptions entièrement en ligne. L\'asso publie ses événements et gère ses inscrits seule.',
        story: {
            processHeading: 'Des messages aux sessions complètes',
            team: {
                title: 'L\'équipe',
                members: [
                    { name: 'Ramy', role: 'Design, développement, inscriptions et admin, mise en ligne', me: true },
                    { name: 'Nassim', role: 'Développement front' },
                    { name: 'Noé', role: 'Chef de projet' },
                    { name: 'Douglas', role: 'Membre du projet' },
                    { name: 'Abdelkrim', role: 'Communication' },
                ],
            },
        },
        cover: { type: 'image', src: '/image/arktic.webp', alt: 'Page d\'accueil du site Arktic' },
        showcase: { type: 'image', src: '/projects/arktic/showcase.webp', focus: 0.68, alt: 'Le site Arktic affiché sur un ordinateur portable, dans une salle d\'escalade' },
        coverMobile: { type: 'image', src: '/image/arktic-mobile.jpg', alt: 'Site Arktic sur mobile' },
        thumbnail: { src: '/image/arktic.webp', alt: 'Arktic' },
        gallery: [],
        links: { live: null, github: 'https://github.com/ramynbl/arktic' },
        featured: false,
        archived: false,
        order: 20,
        theme: { accent: '#ffffff' },
        orientation: 'right',
    },

    {
        slug: 'study-ping',
        art: {
            title: 'Un bot qui a une tête',
            body: 'Un avatar rond, des stickers et de l\'orange pour les rappels : le bot a une personnalité, pour qu\'on ait envie de lire ses messages au milieu de Discord. **J\'ai fait la direction artistique**, du logo aux stickers.',
            paper: '#2a263f',
            ink: '#ffffff',
            palette: [
                { name: 'Nuit', hex: '#2a263f' },
                { name: 'Orange', hex: '#f48f18' },
                { name: 'Miel', hex: '#f6b342' },
                { name: 'Rose', hex: '#f2bab0' },
                { name: 'Ardoise', hex: '#43567a' },
                { name: 'Violet Discord', hex: '#5865f2' },
            ],
            frame: 'card',
            items: [
                { src: '/projects/study-ping/identite-stickers-flow.webp', alt: 'Sticker Study Ping et son pingouin collé sur un ordinateur portable' },
                { src: '/projects/study-ping/identite-icone-flow.webp', alt: 'Notification Study Ping sur l\'écran verrouillé d\'un téléphone' },
                { src: '/projects/study-ping/identite-stickers-flow-2.webp', alt: 'Les stickers Study Ping sur le capot d\'un ordinateur' },
            ],
            mascot: '/projects/study-ping/avatar.svg',
        },
        title: 'Study Ping',
        client: null,
        year: '2025',
        kind: 'personal',
        category: 'Projet personnel',
        tagline: 'Un bot qui fait gagner du temps à toute une promo.',
        seo: { title: 'Study Ping, bot Discord pour une promo', description: 'Un bot qui fait gagner du temps à toute une promo. Conception, développement, déploiement et identité par Ramy Nebili.' },
        summary:
            'Un bot Discord qui lit l\'emploi du temps de l\'école et envoie automatiquement rappels et résumés quotidiens. Utilisé au quotidien par les étudiants : une **automatisation** simple qui supprime une corvée répétitive.',
        role: 'Conception, développement, déploiement, identité visuelle',
        services: ['Automatisation', 'Intégration d\'API', 'Déploiement'],
        sections: [],
        processHeading: 'Du rappel à la marque',
        process: [
            {
                step: 'Le rappel 20 minutes avant',
                body: 'Vingt minutes avant chaque cours, Study Ping poste un **rappel** dans le salon de la promo et mentionne les groupes concernés : l\'heure, la **salle** et la matière. Plus besoin d\'ouvrir l\'emploi du temps de l\'école pour savoir où aller.',
                visual: {
                    type: 'slideshow',
                    slides: [
                        { src: '/projects/study-ping/etape-rappel-notif.webp', label: 'notification', alt: 'Un téléphone posé sur une table à côté d\'un carnet : sur l\'écran verrouillé, 13:10, la notification Study Ping annonce le cours de 13:30 en salle R.21' },
                    ],
                },
            },
            {
                step: 'Les commandes',
                body: 'Pour voir plus loin, une **commande** suffit. **/prochain_cours** répond dans le salon avec le jour, l\'heure et la salle ; **/semaine** envoie tout le planning du lundi au vendredi **en message privé**. **/jour** et **/demain** font de même pour une seule journée.',
                visual: {
                    type: 'scene-video',
                    src: '/projects/study-ping/etape-commandes-mockup.mp4',
                    poster: '/projects/study-ping/etape-commandes-mockup.webp',
                    alt: 'Reconstitution sur une tablette : /prochain_cours tapée puis la réponse du bot, /semaine, puis le planning reçu en message privé',
                },
            },
            {
                step: 'La lecture de l\'emploi du temps',
                body: 'Le bot lit le **calendrier iCal** de l\'école et le recharge **toutes les heures**. Toutes les 30 secondes, il regarde si un cours commence dans 20 minutes, et garde en mémoire les rappels déjà envoyés pour ne jamais les doubler. Chaque soir à 18 h, un **résumé** du lendemain part dans le salon.',
                visual: {
                    type: 'scene-video',
                    src: '/projects/study-ping/etape-ical.mp4',
                    poster: '/projects/study-ping/etape-ical.webp',
                    alt: 'Animation : un cours lu dans le fichier iCal devient un rappel Discord vingt minutes avant',
                    notes: [
                        { name: 'Toutes les heures', role: 'Le calendrier de l\'école est relu' },
                        { name: 'Toutes les 30 s', role: 'Un cours dans 20 minutes ?' },
                        { name: 'À 18 h', role: 'Le résumé du lendemain' },
                    ],
                },
            },
            {
                step: 'L\'identité de marque',
                body: 'J\'ai dessiné le **logo** et l\'**avatar pingouin** du bot, en déclinaisons claire et sombre, avec la typographie **Junegull** pour les titres et **Nunito** pour les textes. Ici, mis en situation : en stickers et en icône d\'application.',
                visual: {
                    type: 'slideshow',
                    slides: [
                        { src: '/projects/study-ping/identite-stickers-flow.webp', label: 'stickers', alt: 'Le logo Study Ping et l\'avatar pingouin en stickers sur le capot d\'un ordinateur portable' },
                        { src: '/projects/study-ping/identite-icone-flow.webp', label: 'téléphone', alt: 'L\'avatar Study Ping en icône d\'application sur l\'écran verrouillé d\'un téléphone posé sur un bureau' },
                        { src: '/projects/study-ping/identite-stickers-flow-2.webp', label: 'stickers, autre angle', alt: 'L\'avatar pingouin et le logo Study Ping en stickers sur un ordinateur portable fermé' },
                    ],
                },
            },
        ],
        film: {
            title: 'Le film',
            body: 'Quarante secondes pour montrer Study Ping en situation : la salle oubliée, le rappel, puis la commande **/semaine**. Sous-titres en français.',
            src: '/projects/study-ping/film.mp4',
            poster: '/projects/study-ping/film-affiche.webp',
            captions: '/projects/study-ping/film.fr.vtt',
        },
        tools: ['Node.js', 'Discord.js', 'Node-Cron', 'iCal', 'Railway'],
        cover: { type: 'image', src: '/projects/study-ping/showcase.webp', alt: 'Le bot Study Ping dans Discord, sur un ordinateur portable posé sur un bureau de nuit, face à la ville' },
        showcase: { type: 'image', src: '/projects/study-ping/showcase.webp', focus: 0.66, alt: 'Le bot Study Ping dans Discord, sur un ordinateur portable posé sur un bureau de nuit, face à la ville' },
        device: 'image',
        coverMobile: null,
        thumbnail: { src: '/projects/study-ping/showcase.webp', alt: 'Study Ping' },
        gallery: [],
        links: { live: null, github: 'https://github.com/ramynbl/hetic-bot' },
        featured: true,
        archived: false,
        order: 30,
        theme: { accent: '#5865F2' },
        orientation: 'left',
    },

    // ------------------------------------------------------------------
    // ARCHIVES : retirés de la home, de /projects et du sitemap.
    // Leur page reste accessible par lien direct. Repasser `archived` à
    // false suffit à les réafficher.
    // ------------------------------------------------------------------

    {
        slug: 'stk',
        art: {
            title: 'Une table d\'architecte',
            body: 'Beige papier, verts sauge et une typo sans fioriture (Geist) : le jeu ressemble à une table de travail d\'architecte, posée et lisible. **La direction artistique est de Guillaume**, je l\'ai aidé à la mettre en place avec Karen.',
            paper: '#f1eee7',
            ink: '#1a1a1a',
            palette: [
                { name: 'Papier', hex: '#f1eee7' },
                { name: 'Carton', hex: '#ece7dc' },
                { name: 'Encre', hex: '#1a1a1a' },
                { name: 'Sauge', hex: '#4f6750' },
                { name: 'Lichen', hex: '#a8b8a3' },
                { name: 'Terre cuite', hex: '#c87f6a' },
            ],
            frame: 'card',
            items: [
                { src: '/projects/stk/showcase.webp', alt: 'STK sur un ordinateur portable, sur fond vert sauge' },
                { src: '/projects/stk/etape-revelation-v2.webp', alt: 'STK ouvert sur un ordinateur, dans un atelier d\'architecte' },
                { src: '/projects/stk/etape-maquette-v2.webp', alt: 'Les cartes du jeu sur une tablette posée sur une table' },
            ],
        },
        title: 'STK Architecture',
        client: 'STK Architecture',
        year: '2026',
        kind: 'school',
        category: 'Projet école',
        team: 'Groupe de 6',
        tagline: 'Un jeu de cartes sur le biomimétisme, passé du papier au navigateur.',
        seo: { title: 'STK Architecture, jeu de cartes web', description: 'Jeu de cartes sur le biomimétisme, passé du papier au navigateur. Projet HETIC en équipe de six.' },
        summary:
            'STK Architecture, agence d\'architecture bio-inspirée, avait un jeu de cartes physique : associer un élément du vivant à l\'innovation humaine qui s\'en inspire. Un projet HETIC à six pour l\'adapter au web, où j\'étais **chef de projet**, en charge du **développement**, de l\'**intégration** et des **animations**.',
        role: 'Chef de projet, développement et intégration, animations',
        services: ['Gestion de projet', 'Développement', 'Intégration', 'Animations'],
        sections: [],
        tools: ['React', 'Vite', 'Framer Motion', 'React Router', 'Figma'],
        live: { devices: ['macbook'], note: 'Cliquez sur l\'écran pour jouer ici', sound: true, mobileShot: '/projects/stk/etape-partie-v3.webp', posters: { macbook: '/projects/stk/etape-partie-v3.webp' } },
        process: [
            {
                step: 'Du jeu physique au web',
                body: 'Le jeu existait en cartes. La demande : le mettre **en ligne**, pour s\'en servir en atelier, en événement ou en classe sans transporter de paquet. **21 paires**, chacune entre une carte **Inspiration** (le vivant) et une carte **Innovation** (ce que l\'humain en a tiré). Guillaume et Karen ont réalisé la direction artistique, le storyboard et les cartes.',
                visual: {
                    type: 'scene-video',
                    src: '/projects/stk/etape-maquette-v2.mp4',
                    poster: '/projects/stk/etape-maquette-v2.webp',
                    alt: 'La maquette Figma du jeu STK sur une tablette posée à plat, entourée de cartes en papier',
                },
            },
            {
                step: 'Une partie, étape par étape',
                body: 'Un écran d\'accueil, trois écrans pour comprendre le principe, puis le plateau : les cartes Inspiration à gauche, les cartes Innovation à droite. On en choisit une de chaque côté, elles s\'agrandissent au centre, et le bouton **Lier** valide la paire. **Pas de score, pas de chrono** : le jeu vise de 8 ans aux adultes.',
                visual: {
                    type: 'scene-video',
                    src: '/projects/stk/etape-partie-v3.mp4',
                    poster: '/projects/stk/etape-partie-v3.webp',
                    alt: 'Vidéo du jeu : l\'accueil, les écrans d\'introduction, puis le choix d\'une carte sur le plateau',
                },
            },
            {
                step: 'Les animations de révélation',
                body: 'Toute la pédagogie tient dans ce moment. Une mauvaise paire affiche une **piste d\'observation**, sans pénalité. La bonne paire révèle **le lien biomimétique** : pourquoi le vivant a trouvé cette solution, et comment on l\'a copiée. J\'ai réalisé ces **animations** avec **Framer Motion** : l\'explication arrive toujours après la découverte, jamais avant.',
                visual: {
                    type: 'scene-video',
                    src: '/projects/stk/etape-revelation-v2.mp4',
                    poster: '/projects/stk/etape-revelation-v2.webp',
                    alt: 'Vidéo du jeu : martin-pêcheur et éoliennes donnent une piste d\'observation, puis martin-pêcheur et TGV japonais révèlent le lien biomimétique',
                    notes: [
                        { name: 'Mauvaise paire', role: 'Une piste pour regarder autrement' },
                        { name: 'Bonne paire', role: 'Le lien biomimétique et sa source' },
                    ],
                },
            },
            {
                step: 'Piloter l\'équipe et livrer',
                body: 'Comme chef de projet, j\'ai réparti le travail entre six personnes et tenu le fil jusqu\'à la **mise en ligne**. Les 21 paires sont rangées en **trois séquences** (8, 8 puis 5) jouables chacune seule, pour adapter la durée à un atelier court ou à une séance en classe. Le jeu est **documenté** pour que l\'agence puisse le reprendre.',
                visual: {
                    type: 'delivery',
                    src: '/projects/stk/etape-livraison-v3.webp',
                    text: 'En ligne, sans compte.',
                    lines: [
                        { text: 'En ligne,', x: 26.7, y: 20.5 },
                        { text: 'sans', x: 46.7, y: 28.5 },
                        { text: 'compte.', x: 55.4, y: 36.5 },
                    ],
                },
            },
        ],
        challenges: 'Garder ce qui fait marcher le jeu en cartes, **observer puis découvrir**, sans le transformer en quiz. Et faire avancer six personnes aux métiers différents vers une seule version en ligne.',
        result: 'Un jeu **en ligne, jouable sans compte ni installation**, sur n\'importe quel navigateur.',
        story: {
            processHeading: 'Du jeu de cartes au navigateur',
            team: {
                title: 'L\'équipe',
                members: [
                    { name: 'Ramy', role: 'Chef de projet, développement et intégration, animations', me: true },
                    { name: 'Guillaume', role: 'Direction artistique, storyboard, cartes' },
                    { name: 'Karen', role: 'Cartes et visuels' },
                    { name: 'Nassim', role: 'Développement front' },
                    { name: 'Noé', role: 'Gamification, textes, recherche' },
                    { name: 'Louis', role: 'Gamification, textes, recherche' },
                ],
            },
        },
        cover: { type: 'image', src: '/projects/stk/cover-v2.webp', alt: 'Le jeu STK sur une tablette posée sur un support, dans un atelier d\'architecture : le plateau avec le martin-pêcheur et les éoliennes' },
        showcase: { type: 'image', src: '/projects/stk/cover-v2.webp', focus: 0.62, alt: 'Le jeu STK sur une tablette posée sur un support, dans un atelier d\'architecture : le plateau avec le martin-pêcheur et les éoliennes' },
        coverMobile: null,
        thumbnail: { src: '/projects/stk/cover-v2.webp', alt: 'STK Architecture' },
        gallery: [],
        links: { live: 'https://stk-card-game.vercel.app/', github: 'https://github.com/ramynbl/stk-card-game' },
        featured: true,
        archived: false,
        order: 35,
        theme: { accent: '#2fa89a' },
        orientation: 'right',
    },

    {
        slug: 'anime-finder',
        title: 'Anime Finder',
        client: null,
        year: '2026',
        kind: 'school',
        category: 'Projet école',
        tagline: 'Un score éditorial pour dénicher les vraies pépites.',
        summary:
            'Une plateforme de recommandation qui dépasse la simple moyenne. L\'algorithme calcule un **score éditorial** basé sur la régularité et la stabilité des notes d\'épisodes, pour identifier les véritables pépites du catalogue.',
        role: 'Analyse de données, interface, restitution',
        services: ['Data', 'Interface web'],
        sections: [],
        tools: ['Python', 'Pandas', 'NumPy', 'FastAPI', 'Jupyter', 'Streamlit', 'JavaScript'],
        cover: { type: 'video', src: '/image/anime.mp4', poster: '/image/anime-thumbnail.webp', alt: 'Aperçu animé d\'Anime Finder' },
        coverMobile: { type: 'image', src: '/image/anime-mobile.jpg', alt: 'Anime Finder sur mobile' },
        thumbnail: { src: '/image/anime-thumbnail.webp', alt: 'Anime Finder' },
        gallery: [],
        links: { live: 'https://projet-anime-data.vercel.app/', github: 'https://github.com/ramynbl/projet-anime-data' },
        featured: false,
        archived: true,
        order: 40,
        theme: { accent: '#4facfe' },
        orientation: 'right',
    },

    {
        slug: 'kevin-ai',
        title: 'Kevin AI',
        client: null,
        year: '2025',
        kind: 'personal',
        category: 'Projet personnel',
        tagline: 'Une IA sarcastique et dépressive, en glassmorphism.',
        summary:
            'Une application web mettant en scène une intelligence artificielle à la personnalité atypique. Interface de chat immersive, prompt engineering via l\'API Google Gemini, mémoire contextuelle, effet machine à écrire et synthèse vocale.',
        role: 'Concept, UI, développement',
        services: ['Concept', 'UI design', 'Développement'],
        sections: [],
        tools: ['Node.js', 'Express', 'JavaScript', 'Tailwind CSS', 'Google Gemini API'],
        cover: { type: 'video', src: '/image/kevin.mp4', poster: '/image/kevin.webp', alt: 'Aperçu animé de Kevin AI' },
        coverMobile: null,
        thumbnail: { src: '/image/kevin.webp', alt: 'Kevin AI' },
        gallery: [],
        links: { live: 'https://kevin-ai.up.railway.app/', github: 'https://github.com/ramynbl/kevin-ai' },
        featured: false,
        archived: true,
        order: 50,
        theme: { accent: '#ffffff' },
        orientation: 'left',
    },

    {
        slug: 'fitviz',
        title: 'FitViz',
        client: null,
        year: '2026',
        kind: 'product',
        category: 'Projet IA',
        tagline: 'Un SaaS d\'essayage virtuel entièrement généré par l\'IA.',
        summary:
            'Une plateforme SaaS de virtual try-on entièrement générée par l\'IA : de l\'architecture logicielle aux assets visuels en passant par le contenu. Une application interactive connectée aux APIs d\'IA les plus avancées.',
        role: 'Direction de projet, prompt design, intégration',
        services: ['Pilotage de projet', 'IA générative', 'Produit'],
        sections: [],
        tools: ['Antigravity', 'Claude Code', 'Next.js', 'Nano Banana', 'VEO', 'Replicate API'],
        cover: { type: 'image', src: '/image/fitviz.webp', alt: 'Interface de FitViz' },
        coverMobile: null,
        thumbnail: { src: '/image/fitviz.webp', alt: 'FitViz' },
        gallery: [],
        links: { live: 'https://fit-viz.vercel.app/', github: 'https://github.com/ramynbl/FitViz' },
        featured: false,
        archived: true,
        order: 60,
        theme: { accent: '#ffffff' },
        orientation: 'right',
    },
];
