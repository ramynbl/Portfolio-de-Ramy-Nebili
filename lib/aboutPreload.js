// Préchargement de la 3D de l'About pendant le loader de l'accueil.
import { hasFastWebGL } from './webgl';

export const LOGO_MODEL_URL = '/models/logo-r-gold.glb';

let started = false;

/**
 * Télécharge à l'avance le module three du R et son modèle : en arrivant sur l'About,
 * la 3D démarre sans attendre le réseau. Seulement là où la 3D tournera vraiment
 * (vraie carte graphique, pas de mouvement réduit, pas d'économie de données).
 */
export function preloadAbout3D() {
    if (started || typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (navigator.connection?.saveData) return;
    if (!hasFastWebGL()) return;
    started = true;
    fetch(LOGO_MODEL_URL, { priority: 'low' }).catch(() => {});
    import('@/components/about/logoScene').catch(() => {});
}
