'use client';

import { useEffect, useRef, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { LOGO_PATH, LOGO_VIEWBOX } from '@/components/ui/Logo';
import styles from './MobileMenu.module.css';

const EASE = [0.22, 1, 0.36, 1];
const noop = () => () => {};

/**
 * Menu mobile plein écran : fond noir qui s'ouvre en cercle depuis le bouton,
 * logo R qui se dessine en grand en fond, liens en gros titres qui montent
 * l'un après l'autre. Rendu dans <body> (le header a un transform, qui
 * enfermerait un position: fixed dans sa capsule).
 */
export default function MobileMenu({ open, onClose, nav, pathname, socials, buttonRef }) {
    const reduce = useReducedMotion();
    const panelRef = useRef(null);
    // Vrai seulement côté navigateur : le portail vise document.body.
    const mounted = useSyncExternalStore(noop, () => true, () => false);

    // Défilement bloqué, Échap pour fermer, focus gardé dans le menu.
    useEffect(() => {
        if (!open) return;
        const html = document.documentElement;
        const previous = html.style.overflow;
        html.style.overflow = 'hidden';

        const firstLink = panelRef.current?.querySelector('a');
        firstLink?.focus({ preventScroll: true });

        const onKey = (e) => {
            if (e.key === 'Escape') {
                e.preventDefault();
                onClose();
                return;
            }
            if (e.key !== 'Tab' || !panelRef.current) return;
            const items = [buttonRef.current, ...panelRef.current.querySelectorAll('a, button')].filter(Boolean);
            const first = items[0];
            const last = items[items.length - 1];
            if (e.shiftKey && document.activeElement === first) {
                e.preventDefault();
                last.focus();
            } else if (!e.shiftKey && document.activeElement === last) {
                e.preventDefault();
                first.focus();
            }
        };
        document.addEventListener('keydown', onKey);
        return () => {
            html.style.overflow = previous;
            document.removeEventListener('keydown', onKey);
        };
    }, [open, onClose, buttonRef]);

    if (!mounted) return null;

    const reveal = reduce
        ? { hidden: { opacity: 0 }, show: { opacity: 1 } }
        : {
              hidden: { clipPath: 'circle(0% at calc(100% - 44px) 46px)' },
              show: { clipPath: 'circle(150% at calc(100% - 44px) 46px)' },
          };

    const linkMotion = (i) =>
        reduce
            ? { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { duration: 0.2 } }
            : {
                  initial: { y: '110%' },
                  animate: { y: '0%' },
                  exit: { y: '110%', transition: { duration: 0.2, ease: EASE } },
                  transition: { duration: 0.6, ease: EASE, delay: 0.18 + i * 0.06 },
              };

    return createPortal(
        <AnimatePresence>
            {open && (
                <motion.div
                    key="mobile-menu"
                    id="menu-mobile"
                    ref={panelRef}
                    className={styles.panel}
                    variants={reveal}
                    initial="hidden"
                    animate="show"
                    exit="hidden"
                    transition={{ duration: reduce ? 0.2 : 0.65, ease: EASE }}
                >
                    <svg className={styles.mark} viewBox={LOGO_VIEWBOX} aria-hidden="true" focusable="false">
                        <motion.path
                            d={LOGO_PATH}
                            pathLength={1}
                            initial={reduce ? false : { pathLength: 0, fillOpacity: 0 }}
                            animate={{ pathLength: 1, fillOpacity: 1 }}
                            transition={{
                                pathLength: { duration: 1.4, ease: EASE, delay: 0.2 },
                                fillOpacity: { duration: 0.6, delay: 1.2 },
                            }}
                        />
                        <motion.circle
                            cx="1090.017"
                            cy="964.767"
                            r="91.914"
                            initial={reduce ? false : { scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ type: 'spring', stiffness: 420, damping: 18, delay: 1.1 }}
                            style={{ transformOrigin: '1090px 965px', transformBox: 'view-box' }}
                        />
                    </svg>

                    <nav className={styles.nav} aria-label="Menu mobile">
                        <ul className={styles.list}>
                            {nav.map((item, i) => {
                                const active = pathname === item.href;
                                return (
                                    <li key={item.href} className={styles.item}>
                                        <motion.span className={styles.row} {...linkMotion(i)}>
                                            <Link
                                                href={item.href}
                                                className={`${styles.link} ${active ? styles.active : ''}`}
                                                aria-current={active ? 'page' : undefined}
                                                onClick={onClose}
                                            >
                                                <span className={styles.label}>{item.label}</span>
                                            </Link>
                                        </motion.span>
                                    </li>
                                );
                            })}
                        </ul>
                    </nav>

                    <motion.div
                        className={styles.footer}
                        initial={{ opacity: 0, y: reduce ? 0 : 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.4, delay: reduce ? 0 : 0.5 }}
                    >
                        <a href={socials.linkedin} target="_blank" rel="noopener noreferrer" className={styles.footLink}>
                            LinkedIn
                        </a>
                        <a href={socials.github} target="_blank" rel="noopener noreferrer" className={styles.footLink}>
                            GitHub
                        </a>
                        {socials.cv && (
                            <a href={socials.cv} download className={styles.footLink}>
                                CV
                            </a>
                        )}
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>,
        document.body
    );
}
