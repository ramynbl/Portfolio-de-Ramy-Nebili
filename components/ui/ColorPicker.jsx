'use client';

import { useEffect, useRef, useState } from 'react';
import { BRAND_COLORS, BRAND_KEY, DEFAULT_BRAND, applyBrand } from '@/lib/brandColors';
import styles from './ColorPicker.module.css';

/**
 * Pastille de la couleur du site : au clic, une palette où le visiteur choisit
 * la couleur de marque. Le choix est gardé (localStorage) et posé avant
 * l'affichage par BRAND_BOOT (app/layout.js), sans flash de l'ancienne couleur.
 * placement : 'below' (barre du haut) ou 'right' (barre latérale).
 */
export default function ColorPicker({ placement = 'below', className = '' }) {
    const [open, setOpen] = useState(false);
    const [current, setCurrent] = useState(DEFAULT_BRAND);
    const root = useRef(null);

    useEffect(() => {
        const saved = localStorage.getItem(BRAND_KEY);
        // eslint-disable-next-line react-hooks/set-state-in-effect
        if (BRAND_COLORS[saved]) setCurrent(saved);
    }, []);

    useEffect(() => {
        if (!open) return;
        const onDown = (e) => !root.current?.contains(e.target) && setOpen(false);
        const onKey = (e) => e.key === 'Escape' && setOpen(false);
        document.addEventListener('pointerdown', onDown);
        document.addEventListener('keydown', onKey);
        return () => {
            document.removeEventListener('pointerdown', onDown);
            document.removeEventListener('keydown', onKey);
        };
    }, [open]);

    const choose = (name) => {
        applyBrand(name);
        localStorage.setItem(BRAND_KEY, name);
        setCurrent(name);
    };

    return (
        <div ref={root} className={`${styles.root} ${className}`}>
            <button
                type="button"
                className={styles.trigger}
                onClick={() => setOpen((v) => !v)}
                aria-expanded={open}
                aria-label={`Couleur du site : ${BRAND_COLORS[current].label}. Changer`}
                title="Changer la couleur du site"
            >
                <span className={styles.dot} />
            </button>
            {open && (
                <div className={`${styles.panel} ${styles[placement]}`} role="group" aria-label="Couleur du site">
                    {Object.entries(BRAND_COLORS).map(([name, c]) => (
                        <button
                            key={name}
                            type="button"
                            className={styles.swatch}
                            style={{ background: c.brand }}
                            onClick={() => choose(name)}
                            aria-pressed={current === name}
                            aria-label={c.label}
                            title={c.label}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}
