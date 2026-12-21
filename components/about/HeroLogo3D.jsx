'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import styles from './HeroLogo3D.module.css';

// Logo « R » en 3D. Rendu côté client seulement, module three chargé à la demande
// (import dynamique) : le texte du hero s'affiche sans l'attendre.
// Repli image : mouvement réduit, économie de données, WebGL absent ou erreur,
// rendu logiciel (pas de carte graphique : chaque image coûterait ~200 ms),
// ou machine trop lente une fois la 3D lancée (onSlow, mesuré par logoScene).
let webglOk; // calculé une fois : getSnapshot est appelé à chaque rendu
function canUseWebGL() {
    if (webglOk !== undefined) return webglOk;
    try {
        const c = document.createElement('canvas');
        const gl = c.getContext('webgl2') || c.getContext('webgl');
        if (!gl) return (webglOk = false);
        const info = gl.getExtension('WEBGL_debug_renderer_info');
        const name = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
        webglOk = !/swiftshader|llvmpipe|softpipe|software|basic render/i.test(name);
        gl.getExtension('WEBGL_lose_context')?.loseContext();
    } catch {
        webglOk = false;
    }
    return webglOk;
}

const noop = () => () => {};
const staticOnly = () =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
    Boolean(navigator.connection?.saveData) ||
    !canUseWebGL();

// Lance la 3D une fois la page chargée et le navigateur au repos :
// le texte et les boutons sont utilisables tout de suite, l'image fixe du R patiente.
function whenIdle(fn) {
    let id;
    let timer;
    const idle = () => {
        if ('requestIdleCallback' in window) id = window.requestIdleCallback(fn, { timeout: 2000 });
        else timer = setTimeout(fn, 200);
    };
    if (document.readyState === 'complete') idle();
    else window.addEventListener('load', idle, { once: true });
    return () => {
        window.removeEventListener('load', idle);
        if (id) window.cancelIdleCallback(id);
        clearTimeout(timer);
    };
}

// Vrai quand la 3D ne doit pas tourner (faux au rendu serveur).
export function useStaticOnly() {
    return useSyncExternalStore(noop, staticOnly, () => false);
}

export default function HeroLogo3D({ progressRef, onFail }) {
    const box = useRef(null);
    const failRef = useRef(onFail);
    const [loadState, setState] = useState('loading'); // loading | ready | fallback
    const forceStatic = useStaticOnly();
    const state = forceStatic ? 'fallback' : loadState;

    useEffect(() => {
        failRef.current = onFail;
    });

    useEffect(() => {
        if (forceStatic) return;
        let dispose;
        let cancelled = false;
        const fail = () => {
            if (cancelled) return;
            dispose?.();
            dispose = undefined;
            setState('fallback');
            failRef.current?.();
        };
        const cancelIdle = whenIdle(() =>
            import('./logoScene')
                .then(({ createLogoScene }) =>
                    createLogoScene(box.current, {
                        url: '/models/logo-r-gold.glb',
                        progressRef,
                        onReady: () => !cancelled && setState('ready'),
                        onSlow: fail,
                    })
                )
                .then((d) => {
                    if (cancelled) d?.();
                    else dispose = d;
                })
                .catch(fail)
        );
        return () => {
            cancelled = true;
            cancelIdle();
            dispose?.();
        };
    }, [forceStatic, progressRef]);

    return (
        <div className={styles.stage} aria-hidden="true" data-state={state}>
            <div ref={box} className={styles.canvas} />
            {state !== 'ready' && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                    src="/image/logo-r-gold-poster.webp"
                    srcSet="/image/logo-r-gold-poster-560.webp 560w, /image/logo-r-gold-poster.webp 800w"
                    sizes="(max-width: 768px) 80vw, 560px"
                    alt=""
                    className={styles.poster}
                    width="800"
                    height="800"
                    fetchPriority="high"
                />
            )}
        </div>
    );
}
