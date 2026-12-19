'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { FaLinkedin, FaGithub, FaDownload } from 'react-icons/fa';
import SocialIcon from '../ui/SocialIcon';
import Logo from '@/components/ui/Logo';
import ColorPicker from '@/components/ui/ColorPicker';
import MobileMenu from './MobileMenu';
import styles from './Header.module.css';

export default function HeaderClient({ nav, anchors, socials, cv }) {
    const pathname = usePathname();
    const isHome = pathname === '/';
    const [isOpen, setIsOpen] = useState(false);
    const [isSidebar, setIsSidebar] = useState(false);
    const [onBrand, setOnBrand] = useState(false);
    const [activeSection, setActiveSection] = useState('');

    const burgerRef = useRef(null);
    const toggleMenu = () => setIsOpen((v) => !v);
    const closeMenu = useCallback(() => {
        setIsOpen(false);
        burgerRef.current?.focus({ preventScroll: true });
    }, []);

    // Changement de page : le menu se referme (ajusté pendant le rendu).
    const [menuPath, setMenuPath] = useState(pathname);
    if (menuPath !== pathname) {
        setMenuPath(pathname);
        setIsOpen(false);
    }

    // Capsule → sidebar à points après un écran de scroll (accueil et desktop uniquement :
    // ailleurs, les points renverraient vers les ancres de l'accueil).
    useEffect(() => {
        let ticking = false;
        const handleScroll = () => {
            if (ticking) return;
            ticking = true;
            window.requestAnimationFrame(() => {
                const desktop = window.innerWidth > 768;
                const sidebar = isHome && desktop && window.scrollY > window.innerHeight * 0.9;
                setIsSidebar(sidebar);
                // Sur un aplat de marque, la barre latérale passe au noir.
                const middle = window.innerHeight * 0.4;
                setOnBrand(
                    sidebar &&
                        [...document.querySelectorAll('[data-on-brand]')].some((el) => {
                            const { top, bottom } = el.getBoundingClientRect();
                            return top < middle && bottom > middle;
                        })
                );
                if (sidebar) setIsOpen(false); // le menu mobile n'a pas de sens en mode sidebar
                ticking = false;
            });
        };
        window.addEventListener('scroll', handleScroll, { passive: true });
        window.addEventListener('resize', handleScroll, { passive: true });
        handleScroll();
        return () => {
            window.removeEventListener('scroll', handleScroll);
            window.removeEventListener('resize', handleScroll);
        };
    }, [isHome]);

    // Section active (home uniquement, où vivent les ancres)
    useEffect(() => {
        if (!isHome) return;
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) setActiveSection(entry.target.id);
                });
            },
            { rootMargin: '-40% 0px -40% 0px', threshold: 0 }
        );
        anchors.forEach(({ id }) => {
            const el = document.getElementById(id);
            if (el) observer.observe(el);
        });
        return () => observer.disconnect();
    }, [anchors, isHome]);

    const socialLinks = (cls) => (
        <>
            <SocialIcon href={socials.linkedin} icon={<FaLinkedin />} ariaLabel="LinkedIn" networkType="linkedin" className={cls} />
            <SocialIcon href={socials.github} icon={<FaGithub />} ariaLabel="GitHub" networkType="github" className={cls} />
            {cv && (
                <SocialIcon href={cv.file} icon={<FaDownload />} ariaLabel="Télécharger mon CV" networkType="download" download className={cls} />
            )}
        </>
    );

    return (
        <header className={`${styles.header} ${isSidebar ? styles.sidebar : ''} ${isSidebar && onBrand ? styles.onBrand : ''} ${isOpen ? styles.menuOpen : ''}`}>
            <AnimatePresence mode="wait">
                {!isSidebar ? (
                    <motion.div
                        key="navbar"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className={`container ${styles.navContainer}`}
                    >
                        <Link href="/" className={styles.logo} aria-label="Accueil" data-loader-logo=""><Logo className={styles.logoMark} /></Link>

                        <nav className={styles.desktopNav} aria-label="Navigation principale">
                            <ul className={styles.navList}>
                                {nav.map((item) => (
                                    <li key={item.href}>
                                        <Link
                                            href={item.href}
                                            className={`${styles.navLink} ${pathname === item.href ? styles.navLinkActive : ''}`}
                                        >
                                            {item.label}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </nav>

                        <div className={styles.rightSection}>
                            <ColorPicker className={styles.picker} />
                            <div className={styles.socials}>
                                {socialLinks(styles.headerSocialIcon)}
                            </div>
                            <button
                                ref={burgerRef}
                                type="button"
                                className={`${styles.burgerBtn} ${isOpen ? styles.burgerOpen : ''}`}
                                onClick={toggleMenu}
                                aria-label={isOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
                                aria-expanded={isOpen}
                                aria-controls="menu-mobile"
                            >
                                <span className={styles.burgerLine} />
                                <span className={styles.burgerLine} />
                            </button>
                        </div>
                    </motion.div>
                ) : (
                    <motion.div
                        key="sidebar"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className={styles.sidebarContainer}
                    >
                        <nav className={styles.sidebarNav} aria-label="Sections">
                            {anchors.map(({ id, label, href }, i) => (
                                <Link
                                    key={id}
                                    href={href}
                                    className={`${styles.navDot} ${i === 0 ? styles.navLogo : ''} ${activeSection === id ? styles.active : ''}`}
                                    aria-label={label}
                                    title={label}
                                >
                                    {i === 0 && <Logo className={styles.navLogoMark} />}
                                </Link>
                            ))}
                        </nav>

                        <div className={styles.sidebarSocials}>
                            <ColorPicker placement="right" />
                            {socialLinks(styles.headerSocialIcon)}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <MobileMenu
                open={isOpen}
                onClose={closeMenu}
                nav={nav}
                pathname={pathname}
                socials={{ ...socials, cv: cv?.file }}
                buttonRef={burgerRef}
            />
        </header>
    );
}
