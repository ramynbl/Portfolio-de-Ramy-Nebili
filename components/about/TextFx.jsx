'use client';

import { useSyncExternalStore } from 'react';
import { motion } from 'framer-motion';

const EASE = [0.22, 1, 0.36, 1];

// Lu côté client seulement (snapshot serveur : false) : pas d'écart d'hydratation.
const QUERY = '(prefers-reduced-motion: reduce)';
const subscribe = (cb) => {
    const mq = window.matchMedia(QUERY);
    mq.addEventListener('change', cb);
    return () => mq.removeEventListener('change', cb);
};
export function useReduce() {
    return useSyncExternalStore(subscribe, () => window.matchMedia(QUERY).matches, () => false);
}

const srOnly = {
    position: 'absolute',
    width: 1,
    height: 1,
    overflow: 'hidden',
    clip: 'rect(0 0 0 0)',
    whiteSpace: 'nowrap',
};

// Titre révélé mot par mot, chaque mot monte depuis un masque.
// `immediate` : joue au chargement (hero). Sinon : à l'entrée dans l'écran.
export function Words({ text, delay = 0, stagger = 0.055, immediate = false }) {
    const reduce = useReduce();
    if (reduce) return text;
    const words = text.split(' ');
    const trigger = immediate
        ? { animate: 'show' }
        : { whileInView: 'show', viewport: { once: true, margin: '-12% 0px' } };
    return (
        <motion.span
            initial="hidden"
            {...trigger}
            transition={{ delayChildren: delay, staggerChildren: stagger }}
            style={{ display: 'inline' }}
        >
            <span style={srOnly}>{text}</span>
            {words.map((w, i) => (
                <span key={i} aria-hidden="true">
                    <span style={{ display: 'inline-block', overflow: 'hidden', verticalAlign: 'bottom', padding: '0.22em 0.08em 0.32em', margin: '-0.22em -0.08em -0.32em' }}>
                        <motion.span
                            style={{ display: 'inline-block', willChange: 'transform' }}
                            variants={{ hidden: { y: '115%', rotate: 3 }, show: { y: '0%', rotate: 0 } }}
                            transition={{ duration: 0.9, ease: EASE }}
                        >
                            {w}
                        </motion.span>
                    </span>
                    {i < words.length - 1 ? ' ' : null}
                </span>
            ))}
        </motion.span>
    );
}

// Bloc qui apparaît en fondu avec une légère montée et un flou qui se dissipe.
export function Fade({ children, delay = 0, immediate = false, as = 'div', className, y = 28 }) {
    const reduce = useReduce();
    const Tag = motion[as];
    if (reduce) return <Tag className={className}>{children}</Tag>;
    const trigger = immediate
        ? { animate: { opacity: 1, y: 0, filter: 'blur(0px)' } }
        : { whileInView: { opacity: 1, y: 0, filter: 'blur(0px)' }, viewport: { once: true, margin: '-10% 0px' } };
    return (
        <Tag
            className={className}
            initial={{ opacity: 0, y, filter: 'blur(6px)' }}
            {...trigger}
            transition={{ duration: 0.9, ease: EASE, delay }}
        >
            {children}
        </Tag>
    );
}

// Mot-clé surligné : l'aplat de marque se déploie de gauche à droite.
export function Mark({ children, className, delay = 0.35 }) {
    const reduce = useReduce();
    if (reduce) return <span className={className}>{children}</span>;
    return (
        <motion.span
            className={className}
            initial={{ backgroundSize: '0% 100%', color: 'var(--text)' }}
            whileInView={{ backgroundSize: '100% 100%', color: 'var(--on-brand)' }}
            viewport={{ once: true, margin: '-12% 0px' }}
            transition={{ duration: 0.8, ease: EASE, delay }}
            style={{
                backgroundColor: 'transparent',
                backgroundImage: 'linear-gradient(var(--brand), var(--brand))',
                backgroundRepeat: 'no-repeat',
                backgroundPosition: '0 0',
            }}
        >
            {children}
        </motion.span>
    );
}

// Lignes de la section perso : chaque ligne entre en décalé, les mots-clés se surlignent.
export function PersonalLines({ lines, className, markClassName }) {
    return (
        <div className={className}>
            {lines.map((line) => (
                <Fade as="p" key={line[0].text} y={36}>
                    {line.map((seg) =>
                        seg.mark ? (
                            <Mark key={seg.text} className={markClassName}>{seg.text}</Mark>
                        ) : (
                            seg.text
                        )
                    )}
                </Fade>
            ))}
        </div>
    );
}
