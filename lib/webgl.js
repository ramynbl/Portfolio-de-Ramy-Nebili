// Outils WebGL partagés (R 3D de l'About, vitrine et traînée liquide de l'accueil).

let fastWebGL; // calculé une fois par visite

/**
 * Vrai si le navigateur a WebGL avec une vraie carte graphique. Le rendu logiciel
 * (SwiftShader, llvmpipe : la machine de test de PageSpeed, certains PC sans pilote)
 * coûte 100 à 200 ms par image : on garde alors les images fixes.
 */
export function hasFastWebGL() {
    if (fastWebGL !== undefined) return fastWebGL;
    try {
        const c = document.createElement('canvas');
        const gl = c.getContext('webgl2') || c.getContext('webgl');
        if (!gl) return (fastWebGL = false);
        const info = gl.getExtension('WEBGL_debug_renderer_info');
        const name = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
        fastWebGL = !/swiftshader|llvmpipe|softpipe|software|basic render/i.test(name);
        gl.getExtension('WEBGL_lose_context')?.loseContext();
    } catch {
        fastWebGL = false;
    }
    return fastWebGL;
}

/**
 * Surveille le coût d'un rendu WebGL. On mesure le temps passé dans render(), pas
 * l'écart entre deux images (un onglet caché ou ralenti fausserait la mesure).
 * Après 600 ms de rodage, médiane de 24 rendus : au-delà de 30 ms, onSlow(step)
 * est appelé (step 1 : baisser la résolution, step 2 : abandonner la 3D).
 */
export function createSlowGuard(onSlow, { budget = 30, warmup = 600, samples = 24 } = {}) {
    const startedAt = performance.now();
    const times = [];
    let step = 0;
    let done = false;
    return (renderMs) => {
        if (done || performance.now() - startedAt < warmup) return;
        times.push(renderMs);
        if (times.length < samples) return;
        times.sort((a, b) => a - b);
        const median = times[samples >> 1];
        times.length = 0;
        if (median < budget) {
            done = true;
            return;
        }
        step += 1;
        if (step >= 2) done = true;
        onSlow(step);
    };
}
