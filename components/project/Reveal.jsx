'use client';

import { motion, useReducedMotion } from 'framer-motion';

const EASE = [0.22, 1, 0.36, 1];

/**
 * Entrée d'un bloc de la page détail : il monte de 28 px en apparaissant,
 * une seule fois, quand il entre dans l'écran. `delay` décale les blocs
 * d'un même chapitre (titre, texte, image).
 * Mouvement réduit : l'état final est posé tout de suite.
 */
export default function Reveal({ as = 'div', delay = 0, className, children }) {
    const reduce = useReducedMotion();
    const Tag = motion[as];
    if (reduce) {
        return (
            <Tag className={className} initial={false} animate={{ opacity: 1, y: 0 }}>
                {children}
            </Tag>
        );
    }
    return (
        <Tag
            className={className}
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.8, ease: EASE, delay }}
        >
            {children}
        </Tag>
    );
}
