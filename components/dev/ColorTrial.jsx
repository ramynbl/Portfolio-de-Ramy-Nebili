'use client';

import { useEffect, useState } from 'react';
import styles from './ColorTrial.module.css';

/**
 * TEMPORAIRE : essais de couleur de marque, le temps que Ramy choisisse.
 * Affiché seulement si NEXT_PUBLIC_COLOR_TRIAL=1 au build (jamais en prod).
 * Lien direct : ?couleur=jaune | ocre | vert | orange (jaune = nouvelle couleur, ocre = l'ancienne). Le choix suit d'une page à l'autre.
 * À supprimer avec son import dans app/layout.js une fois la couleur choisie.
 */
const COLORS = {
    jaune: { brand: '#faaa0e', hover: '#ffbe3d', soft: 'rgba(250, 170, 14, 0.12)' },
    ocre: { brand: '#e9b44c', hover: '#f2c46c', soft: 'rgba(233, 180, 76, 0.12)' },
    vert: { brand: '#c6f432', hover: '#d4f75e', soft: 'rgba(198, 244, 50, 0.12)' },
    orange: { brand: '#ff5a1f', hover: '#ff7a47', soft: 'rgba(255, 90, 31, 0.12)' },
};

const KEY = 'color-trial-2';

function apply(name) {
    const c = COLORS[name];
    if (!c) return;
    const root = document.documentElement.style;
    root.setProperty('--brand', c.brand);
    root.setProperty('--brand-hover', c.hover);
    root.setProperty('--brand-soft', c.soft);
}

export default function ColorTrial() {
    const [current, setCurrent] = useState('jaune');

    useEffect(() => {
        const fromUrl = new URLSearchParams(window.location.search).get('couleur');
        const name = COLORS[fromUrl] ? fromUrl : localStorage.getItem(KEY) || 'jaune';
        apply(name);
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setCurrent(name);
    }, []);

    const choose = (name) => {
        apply(name);
        localStorage.setItem(KEY, name);
        setCurrent(name);
        const url = new URL(window.location.href);
        url.searchParams.set('couleur', name);
        window.history.replaceState(null, '', url);
    };

    return (
        <div className={styles.bar} role="group" aria-label="Essais de couleur">
            {Object.entries(COLORS).map(([name, c]) => (
                <button
                    key={name}
                    type="button"
                    onClick={() => choose(name)}
                    aria-pressed={current === name}
                    className={styles.option}
                >
                    <span className={styles.swatch} style={{ background: c.brand }} aria-hidden="true" />
                    {name}
                </button>
            ))}
        </div>
    );
}
