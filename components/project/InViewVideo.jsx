'use client';

import { useEffect, useRef } from 'react';

/**
 * Vidéo muette en boucle qui ne se télécharge et ne joue qu'à l'écran :
 * rien n'est chargé tant qu'elle n'approche pas, et elle se met en pause en sortant.
 */
export default function InViewVideo({ src, poster, className, label }) {
    const ref = useRef(null);

    useEffect(() => {
        const v = ref.current;
        if (!v) return undefined;
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            v.controls = true;
            return undefined;
        }
        const io = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) v.play().catch(() => {});
                else v.pause();
            },
            { rootMargin: '200px 0px' }
        );
        io.observe(v);
        return () => io.disconnect();
    }, []);

    return (
        <video ref={ref} className={className} loop muted playsInline preload="none" poster={poster} aria-label={label}>
            <source src={src} type="video/mp4" />
        </video>
    );
}
