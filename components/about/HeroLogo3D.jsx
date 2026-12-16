'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import styles from './HeroLogo3D.module.css';

// Logo « R » en 3D. Rendu côté client seulement, module three chargé à la demande
// (import dynamique) : le texte du hero s'affiche sans l'attendre.
// Repli image : mouvement réduit, économie de données, WebGL absent ou erreur.
function canUseWebGL() {
    try {
        const c = document.createElement('canvas');
        return Boolean(c.getContext('webgl2') || c.getContext('webgl'));
    } catch {
        return false;
    }
}

const noop = () => () => {};
const staticOnly = () =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
    Boolean(navigator.connection?.saveData) ||
    !canUseWebGL();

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
        import('./logoScene')
            .then(({ createLogoScene }) =>
                createLogoScene(box.current, {
                    url: '/models/logo-r-gold.glb',
                    progressRef,
                    onReady: () => !cancelled && setState('ready'),
                })
            )
            .then((d) => {
                if (cancelled) d?.();
                else dispose = d;
            })
            .catch(() => {
                if (cancelled) return;
                setState('fallback');
                failRef.current?.();
            });
        return () => {
            cancelled = true;
            dispose?.();
        };
    }, [forceStatic, progressRef]);

    return (
        <div className={styles.stage} aria-hidden="true" data-state={state}>
            <div ref={box} className={styles.canvas} />
            {state !== 'ready' && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src="/image/logo-r-gold-poster.png" alt="" className={styles.poster} width="800" height="800" />
            )}
        </div>
    );
}
