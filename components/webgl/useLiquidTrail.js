'use client';

import { useEffect } from 'react';
import { hasFastWebGL } from '@/lib/webgl';

/**
 * Traînée liquide de l'accueil (même shader : ShowcaseRenderer) posée sur un seul visuel.
 * Seulement avec une vraie souris, une vraie carte graphique et sans mouvement réduit ;
 * le rendu s'arrête hors écran, et pour de bon s'il reste trop lent.
 * Sinon, le média HTML reste affiché tel quel.
 *
 * @param {React.RefObject<HTMLElement>} stageRef conteneur qui reçoit le canvas
 * @param {React.RefObject<HTMLImageElement|HTMLVideoElement>} mediaRef le média à déformer
 * @param {React.RefObject<HTMLElement>} [pointerRef] zone qui écoute la souris (texte par-dessus)
 */
export default function useLiquidTrail(stageRef, mediaRef, pointerRef) {
    useEffect(() => {
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
        if (reduce || !fine || !hasFastWebGL()) return undefined;

        let renderer = null;
        let observer = null;
        let cancelled = false;

        import('./ShowcaseRenderer').then(({ default: ShowcaseRenderer }) => {
            const stage = stageRef.current;
            const media = mediaRef.current;
            if (cancelled || !stage || !media) return;
            try {
                renderer = new ShowcaseRenderer(stage, [media], {
                    trail: true,
                    pointerTarget: pointerRef?.current || stage,
                    fadeIn: true,
                    // Trop lent : on retire la traînée, le média HTML reste affiché.
                    onSlow: () => {
                        observer?.disconnect();
                        renderer?.destroy();
                        renderer = null;
                    },
                });
            } catch {
                return;
            }
            observer = new IntersectionObserver(([entry]) => {
                if (entry.isIntersecting) renderer.resume();
                else renderer.pause();
            });
            observer.observe(stage);
        });

        return () => {
            cancelled = true;
            observer?.disconnect();
            renderer?.destroy();
        };
    }, [stageRef, mediaRef, pointerRef]);
}
