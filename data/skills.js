// Outils et compétences. Futur document CMS « skill ».
// `icon` est une clé résolue par lib/icons.js.
//
// `status` dit comment la compétence est pratiquée, jamais un niveau qui
// dévalorise : Maîtrise · Autonome · Projet client · En formation (HETIC).
export const skillCategories = [
    'Marketing & Acquisition',
    'Data & Analytics',
    'UX & Design',
    'Web & No-code',
    'Pilotage, outils & déploiement',
];

export const skillCategoryMessages = {
    'Tout': 'Du premier audit à la mise en ligne, les outils que je combine pour faire décoller un site.',
    'Marketing & Acquisition': 'J\'attire le bon trafic et je le transforme en contacts.',
    'Data & Analytics': 'Je mesure ce qui compte et je décide sur des chiffres.',
    'UX & Design': 'Je conçois des interfaces claires, avec une rigueur de graphiste.',
    'Web & No-code': 'Je construis et je mets en ligne, du no-code au code.',
    'Pilotage, outils & déploiement': 'Je cadre, j\'automatise et je livre en production.',
};

export const skills = [
    // --- MARKETING & ACQUISITION ---
    { name: 'SEO', icon: 'seo', color: '#4ADE80', desc: 'Référencement naturel, structure et contenu', status: 'En formation (HETIC)', category: 'Marketing & Acquisition' },
    { name: 'Google Ads', icon: 'googleads', color: '#4285F4', desc: 'Campagnes SEA et recherche payante', status: 'En formation (HETIC)', category: 'Marketing & Acquisition' },
    { name: 'Meta Ads', icon: 'meta', color: '#0081FB', desc: 'Social Ads Facebook et Instagram', status: 'En formation (HETIC)', category: 'Marketing & Acquisition' },
    { name: 'Semrush', icon: 'semrush', color: '#FF642D', desc: 'Audit SEO et veille concurrentielle', status: 'Autonome', category: 'Marketing & Acquisition' },
    { name: 'Benchmark concurrentiel', icon: 'benchmark', color: '#F59E0B', desc: 'Analyse comparative et positionnement', status: 'Projet client', category: 'Marketing & Acquisition' },
    { name: 'Copywriting', icon: 'copywriting', color: '#A78BFA', desc: 'Messages, accroches et pages de vente', status: 'Autonome', category: 'Marketing & Acquisition' },
    { name: 'Content marketing', icon: 'strategy', color: '#38BDF8', desc: 'Ligne éditoriale et production de contenu', status: 'Projet client', category: 'Marketing & Acquisition' },
    { name: 'Brevo', icon: 'brevo', color: '#0B996E', desc: 'Emailing et marketing automation', status: 'Autonome', category: 'Marketing & Acquisition' },

    // --- DATA & ANALYTICS ---
    { name: 'Google Analytics 4', icon: 'googleanalytics', color: '#E8710A', desc: 'Suivi d\'audience et de conversions', status: 'En formation (HETIC)', category: 'Data & Analytics' },
    { name: 'Google Tag Manager', icon: 'googletagmanager', color: '#246FDB', desc: 'Pose et gestion des balises', status: 'En formation (HETIC)', category: 'Data & Analytics' },
    { name: 'Search Console', icon: 'searchconsole', color: '#4285F4', desc: 'Indexation et performance de recherche', status: 'Autonome', category: 'Data & Analytics' },
    { name: 'Looker Studio', icon: 'looker', color: '#4285F4', desc: 'Tableaux de bord et data visualisation', status: 'Autonome', category: 'Data & Analytics' },
    { name: 'Plan de mesure', icon: 'measure', color: '#22D3EE', desc: 'Objectifs, KPI et événements à suivre', status: 'En formation (HETIC)', category: 'Data & Analytics' },
    { name: 'CRO', icon: 'cro', color: '#F472B6', desc: 'Optimisation du taux de conversion et A/B tests', status: 'En formation (HETIC)', category: 'Data & Analytics' },
    { name: 'Hotjar', icon: 'hotjar', color: '#FF3C00', desc: 'Heatmaps et enregistrements de session', status: 'Autonome', category: 'Data & Analytics' },
    { name: 'SQL', icon: 'mysql', color: '#4479A1', desc: 'Interrogation de bases de données', status: 'Projet client', category: 'Data & Analytics' },
    { name: 'SQLite', icon: 'sqlite', color: '#003B57', desc: 'Base de données légère embarquée', status: 'Projet client', category: 'Data & Analytics' },
    { name: 'Google Sheets', icon: 'googlesheets', color: '#34A853', desc: 'Reporting, calculs et suivi de campagne', status: 'Maîtrise', category: 'Data & Analytics' },

    // --- UX & DESIGN ---
    { name: 'Figma', icon: 'figma', color: '#F24E1E', desc: 'Maquettes, prototypes et design system', status: 'Maîtrise', category: 'UX & Design' },
    { name: 'Audit UX', icon: 'audit', color: '#FBBF24', desc: 'Analyse de l\'existant et recommandations', status: 'Projet client', category: 'UX & Design' },
    { name: 'Design system', icon: 'designsystem', color: '#818CF8', desc: 'Composants, styles et cohérence d\'interface', status: 'Projet client', category: 'UX & Design' },
    { name: 'Test utilisateur', icon: 'usertest', color: '#2DD4BF', desc: 'Protocole, passation et restitution', status: 'En formation (HETIC)', category: 'UX & Design' },
    { name: 'Illustrator', icon: 'illustrator', color: '#FF9A00', desc: 'Logos, illustrations et assets vectoriels', status: 'Maîtrise', category: 'UX & Design' },
    { name: 'Photoshop', icon: 'photoshop', color: '#31A8FF', desc: 'Retouche et composition d\'image', status: 'Maîtrise', category: 'UX & Design' },
    { name: 'InDesign', icon: 'indesign', color: '#FF3366', desc: 'Mise en page print et web', status: 'Maîtrise', category: 'UX & Design' },
    { name: 'After Effects', icon: 'aftereffects', color: '#9999FF', desc: 'Motion design et animation d\'interface', status: 'Autonome', category: 'UX & Design' },
    { name: 'Blender', icon: 'blender', color: '#F5792A', desc: 'Visuels et scènes 3D pour le web', status: 'Autonome', category: 'UX & Design' },
    { name: 'Canva', icon: 'canva', color: '#00C4CC', desc: 'Déclinaisons rapides pour les réseaux', status: 'Maîtrise', category: 'UX & Design' },
    { name: 'Framer', icon: 'framer', color: '#0055FF', desc: 'Prototypage interactif haute fidélité', status: 'Autonome', category: 'UX & Design' },

    // --- WEB & NO-CODE ---
    { name: 'Webflow', icon: 'webflow', color: '#146EF5', desc: 'Sites sur mesure sans développement', status: 'Autonome', category: 'Web & No-code' },
    { name: 'WordPress', icon: 'wordpress', color: '#21759B', desc: 'CMS, thèmes et sites vitrines', status: 'Autonome', category: 'Web & No-code' },
    { name: 'Shopify', icon: 'shopify', color: '#7AB55C', desc: 'Boutiques en ligne et fiches produit', status: 'Autonome', category: 'Web & No-code' },
    { name: 'Sanity', icon: 'sanity', color: '#F03E2F', desc: 'CMS headless pour contenus éditoriaux', status: 'Projet client', category: 'Web & No-code' },
    { name: 'HTML5', icon: 'html', color: '#E34F26', desc: 'Structure sémantique et accessibilité', status: 'Maîtrise', category: 'Web & No-code' },
    { name: 'CSS3', icon: 'css', color: '#1572B6', desc: 'Responsive, animations et design tokens', status: 'Maîtrise', category: 'Web & No-code' },
    { name: 'JavaScript', icon: 'javascript', color: '#F7DF1E', desc: 'Interactivité et intégration d\'API', status: 'Autonome', category: 'Web & No-code' },
    { name: 'React', icon: 'react', color: '#61DAFB', desc: 'Interfaces à composants', status: 'Autonome', category: 'Web & No-code' },
    { name: 'Next.js', icon: 'nextjs', color: '#FFFFFF', desc: 'Sites rapides et optimisés pour le SEO', status: 'Projet client', category: 'Web & No-code' },
    { name: 'Tailwind', icon: 'tailwind', color: '#06B6D4', desc: 'Intégration rapide et cohérente', status: 'Autonome', category: 'Web & No-code' },
    { name: 'Three.js', icon: 'threejs', color: '#FFFFFF', desc: 'Scènes 3D interactives dans le navigateur', status: 'Projet client', category: 'Web & No-code' },
    { name: 'Node.js', icon: 'nodejs', color: '#339933', desc: 'Scripts, automatisations et petits services', status: 'Autonome', category: 'Web & No-code' },

    // --- PILOTAGE, OUTILS & DÉPLOIEMENT ---
    { name: 'Gestion de projet agile', icon: 'agile', color: '#FB923C', desc: 'Kanban, sprints et coordination multi-projets', status: 'Projet client', category: 'Pilotage, outils & déploiement' },
    { name: 'Salesforce', icon: 'salesforce', color: '#00A1E0', desc: 'CRM et suivi de portefeuille client', status: 'Maîtrise', category: 'Pilotage, outils & déploiement' },
    { name: 'HubSpot', icon: 'hubspot', color: '#FF7A59', desc: 'CRM marketing et tunnels de conversion', status: 'Autonome', category: 'Pilotage, outils & déploiement' },
    { name: 'n8n', icon: 'n8n', color: '#EA4B71', desc: 'Automatisation de workflows', status: 'Autonome', category: 'Pilotage, outils & déploiement' },
    { name: 'Make', icon: 'make', color: '#6D00CC', desc: 'Scénarios d\'automatisation sans code', status: 'Autonome', category: 'Pilotage, outils & déploiement' },
    { name: 'ChatGPT', icon: 'openai', color: '#FFFFFF', desc: 'Production de contenu et gain de temps', status: 'Maîtrise', category: 'Pilotage, outils & déploiement' },
    { name: 'Claude', icon: 'claude', color: '#D97757', desc: 'Analyse, rédaction et assistance au code', status: 'Maîtrise', category: 'Pilotage, outils & déploiement' },
    { name: 'Notion', icon: 'notion', color: '#FFFFFF', desc: 'Documentation et suivi de projet', status: 'Maîtrise', category: 'Pilotage, outils & déploiement' },
    { name: 'Trello', icon: 'trello', color: '#0052CC', desc: 'Tableaux Kanban et priorisation', status: 'Maîtrise', category: 'Pilotage, outils & déploiement' },
    { name: 'Git', icon: 'git', color: '#F05032', desc: 'Versionnage et travail en équipe', status: 'Autonome', category: 'Pilotage, outils & déploiement' },
    { name: 'Docker', icon: 'docker', color: '#2496ED', desc: 'Environnements isolés et reproductibles', status: 'Projet client', category: 'Pilotage, outils & déploiement' },
    { name: 'Vercel', icon: 'vercel', color: '#FFFFFF', desc: 'Mise en ligne et aperçus de déploiement', status: 'Maîtrise', category: 'Pilotage, outils & déploiement' },
    { name: 'Railway', icon: 'railway', color: '#FFFFFF', desc: 'Hébergement d\'applications et de services', status: 'Autonome', category: 'Pilotage, outils & déploiement' },
    { name: 'Netlify', icon: 'netlify', color: '#00C7B7', desc: 'Déploiement continu de sites statiques', status: 'Autonome', category: 'Pilotage, outils & déploiement' },
    { name: 'Render', icon: 'render', color: '#46E3B7', desc: 'Hébergement cloud unifié', status: 'Autonome', category: 'Pilotage, outils & déploiement' },
];

// --- Étages des compétences (9 déc. 2026) ---
// Une catégorie par étage, les cartes dans l'ordre d'affichage.
// Les tableaux ci-dessus restent en place pour revenir à l'ancien carrousel.
// `training: true` affiche « En formation » : jamais d'autre niveau.
// `icon` est une clé de lib/icons.js ; sans icône connue, la carte montre l'initiale.
export const skillDomains = [
    {
        id: 'produit',
        title: 'Produit',
        text: 'J\'interroge les utilisateurs, je cadre le besoin, puis je sors un MVP qu\'on teste et qu\'on améliore.',
        proof: 'Beavy, Study Ping, Focus Defence',
        items: [
            { name: 'Notion', icon: 'notion', color: '#FFFFFF', desc: 'Documentation et suivi de projet' },
            { name: 'Trello', icon: 'trello', color: '#2684FF', desc: 'Tableaux Kanban et priorisation' },
            { name: 'Gestion agile', icon: 'agile', color: '#FB923C', desc: 'Kanban, sprints et coordination multi-projets' },
            { name: 'Interviews utilisateurs', icon: 'interview', color: '#2DD4BF', desc: 'Entretiens pour comprendre le vrai besoin' },
            { name: 'Personas', icon: 'persona', color: '#F472B6', desc: 'Profils types tirés des entretiens' },
            { name: 'User stories', icon: 'copywriting', color: '#FB923C', desc: 'Besoins découpés, priorisés, rangés au backlog' },
            { name: 'Cadrage et specs', icon: 'strategy', color: '#38BDF8', desc: 'Périmètre, objectifs et livrables posés à plat' },
            { name: 'MVP', icon: 'mvp', color: '#A78BFA', desc: 'Une première version utile, vite en ligne' },
            { name: 'Phases de test', icon: 'check', color: '#4ADE80', desc: 'De vrais utilisateurs face au produit' },
            { name: 'Itérations', icon: 'cro', color: '#FBBF24', desc: 'Des corrections guidées par les retours' },
        ],
    },
    {
        id: 'ux-ui',
        title: 'UX/UI',
        text: 'J\'observe comment les gens se servent d\'un site, puis je dessine des écrans où ils trouvent sans chercher.',
        items: [
            { name: 'Figma', icon: 'figmacolor', color: '#A259FF', desc: 'Maquettes, prototypes et design system' },
            { name: 'Recherche utilisateur', icon: 'users', color: '#22D3EE', desc: 'Observer et interroger avant de dessiner' },
            { name: 'Audit UX', icon: 'audit', color: '#FBBF24', desc: 'Analyse de l\'existant et recommandations' },
            { name: 'Prototypes', icon: 'prototype', color: '#F472B6', desc: 'Parcours cliquables, prêts à tester' },
            { name: 'Design system', icon: 'designsystem', color: '#818CF8', desc: 'Composants, styles et cohérence d\'interface' },
            { name: 'Tests utilisateurs', icon: 'check', color: '#2DD4BF', desc: 'Protocole, passation et restitution' },
            { name: 'Framer', icon: 'framer', color: '#0099FF', desc: 'Prototypage interactif haute fidélité' },
        ],
    },
    {
        id: 'ia',
        title: 'IA et automatisation',
        text: 'Je construis des agents et des automatisations qui font gagner des heures, sur mes projets comme chez mes clients.',
        proof: 'Beavy, Study Ping',
        items: [
            { name: 'Claude Code', icon: 'claude', color: '#D97757', desc: 'Agents de code, sous-agents et MCP au quotidien' },
            { name: 'Antigravity', icon: 'antigravity', color: '#3186FF', desc: 'Développement agentique, de l\'idée au prototype' },
            { name: 'ChatGPT et Codex', icon: 'openai', color: '#FFFFFF', desc: 'Recherche, contenu et assistance au code' },
            { name: 'Bots Discord', icon: 'discord', color: '#5865F2', desc: 'Automatisations pour Beavy et Study Ping' },
            { name: 'n8n', icon: 'n8n', color: '#EA4B71', desc: 'Workflows automatisés reliés à l\'IA' },
            { name: 'Make', icon: 'make', color: '#A855F7', desc: 'Scénarios d\'automatisation sans code' },
            { name: 'API de modèles', icon: 'api', color: '#22D3EE', desc: 'Des modèles d\'IA branchés aux outils métier' },
            { name: 'Skills et plugins', icon: 'plugin', color: '#F59E0B', desc: 'Outils sur mesure, taillés pour chaque projet' },
            { name: 'Assistant IA local', icon: 'localai', color: '#4ADE80', desc: 'Un assistant entraîné, bientôt sur ce site' },
            { name: 'Prototypage IA', icon: 'mvp', color: '#F472B6', desc: 'Une idée testable en quelques heures' },
        ],
    },
    {
        id: 'sites-acquisition',
        title: 'Sites et acquisition',
        text: 'Je mets le site en ligne, puis je fais venir du monde et je mesure ce qui convertit.',
        items: [
            { name: 'Sanity', icon: 'sanity', color: '#F03E2F', desc: 'CMS headless pour contenus éditoriaux' },
            { name: 'Webflow', icon: 'webflow', color: '#146EF5', desc: 'Sites sur mesure sans développement' },
            { name: 'WordPress', icon: 'wordpress', color: '#3A9BC8', desc: 'CMS, thèmes et sites vitrines' },
            { name: 'Shopify', icon: 'shopify', color: '#7AB55C', desc: 'Boutiques en ligne et fiches produit' },
            { name: 'SEO', icon: 'seo', color: '#4ADE80', desc: 'Référencement naturel, structure et contenu', training: true },
            { name: 'Google Ads', icon: 'googleads', color: '#4285F4', desc: 'Campagnes SEA et recherche payante', training: true },
            { name: 'Meta Ads', icon: 'meta', color: '#0081FB', desc: 'Social Ads Facebook et Instagram', training: true },
            { name: 'GA4', icon: 'googleanalytics', color: '#E8710A', desc: 'Suivi d\'audience et de conversions', training: true },
            { name: 'Tag Manager', icon: 'googletagmanager', color: '#246FDB', desc: 'Pose et gestion des balises', training: true },
            { name: 'Search Console', icon: 'searchconsole', color: '#4285F4', desc: 'Indexation et performance de recherche' },
            { name: 'Looker Studio', icon: 'looker', color: '#4285F4', desc: 'Tableaux de bord et data visualisation' },
            { name: 'Hotjar', icon: 'hotjar', color: '#FF3C00', desc: 'Heatmaps et enregistrements de session' },
            { name: 'Brevo', icon: 'brevo', color: '#0B996E', desc: 'Emailing et marketing automation' },
            { name: 'HubSpot', icon: 'hubspot', color: '#FF7A59', desc: 'CRM marketing et tunnels de conversion' },
        ],
    },
    {
        id: 'creation',
        title: 'Création visuelle',
        text: 'Mon passé de graphiste, au service des interfaces et des contenus que je produis aujourd\'hui.',
        items: [
            { name: 'Illustrator', icon: 'illustrator', color: '#FF9A00', desc: 'Logos, illustrations et assets vectoriels' },
            { name: 'Photoshop', icon: 'photoshop', color: '#31A8FF', desc: 'Retouche et composition d\'image' },
            { name: 'InDesign', icon: 'indesign', color: '#FF3366', desc: 'Mise en page print et web' },
            { name: 'After Effects', icon: 'aftereffects', color: '#9999FF', desc: 'Motion design et animation d\'interface' },
            { name: 'Blender', icon: 'blender', color: '#F5792A', desc: 'Visuels et scènes 3D pour le web' },
            { name: 'Canva', icon: 'canva', color: '#00C4CC', desc: 'Déclinaisons rapides pour les réseaux' },
        ],
    },
    {
        id: 'code',
        title: 'Code et déploiement',
        text: 'Je connais assez la technique pour prototyper, mettre en ligne et parler la même langue que les développeurs.',
        items: [
            { name: 'Three.js', icon: 'threejs', color: '#FFFFFF', desc: 'Scènes 3D interactives dans le navigateur' },
            { name: 'Docker', icon: 'docker', color: '#2496ED', desc: 'Environnements isolés et reproductibles' },
            { name: 'Next.js', icon: 'nextjs', color: '#FFFFFF', desc: 'Sites rapides et optimisés pour le SEO' },
            { name: 'React', icon: 'react', color: '#61DAFB', desc: 'Interfaces à composants' },
            { name: 'JavaScript', icon: 'javascript', color: '#F7DF1E', desc: 'Interactivité et intégration d\'API' },
            { name: 'HTML et CSS', icon: 'html', color: '#E34F26', desc: 'Structure sémantique, responsive et animations' },
            { name: 'Node.js', icon: 'nodejs', color: '#5FA04E', desc: 'Scripts, automatisations et petits services' },
            { name: 'SQL', icon: 'mysql', color: '#4D9BC9', desc: 'Interrogation de bases de données' },
            { name: 'Git', icon: 'git', color: '#F05032', desc: 'Versionnage et travail en équipe' },
            { name: 'Vercel', icon: 'vercel', color: '#FFFFFF', desc: 'Mise en ligne et aperçus de déploiement' },
            { name: 'Railway', icon: 'railway', color: '#FFFFFF', desc: 'Hébergement d\'applications et de services' },
        ],
    },
];
