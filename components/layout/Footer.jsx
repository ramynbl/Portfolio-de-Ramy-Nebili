import Link from 'next/link';
import { FiArrowUpRight, FiDownload } from 'react-icons/fi';
import { getSiteSettings, getProfile } from '@/lib/content';
import Logo from '@/components/ui/Logo';
import CookieButton from '@/components/analytics/CookieButton';
import styles from './Footer.module.css';

/**
 * Pied de page : une bande compacte. `tone="brand"` la pose sur l'aplat de
 * marque, dans la continuité du final de la home ; ailleurs, fond noir.
 */
export default async function Footer({ tone = 'dark' }) {
    const [site, profile] = await Promise.all([getSiteSettings(), getProfile()]);
    const cv = profile.cvs[0];
    const onBrand = tone === 'brand';

    return (
        <footer
            className={`${styles.footer} ${onBrand ? styles.brand : ''}`}
            {...(onBrand ? { 'data-on-brand': true } : {})}
        >
            <div className={styles.inner}>
                <nav className={styles.group} aria-label="Pied de page">
                    {site.nav.map((item) => (
                        <Link key={item.href} href={item.href} className={styles.link}>{item.label}</Link>
                    ))}
                </nav>

                <div className={`${styles.group} ${styles.groupEnd}`}>
                    <a href={`mailto:${profile.email}`} className={styles.link}>{profile.email}</a>
                    <a href={profile.socials.linkedin} target="_blank" rel="noopener noreferrer" className={styles.link}>
                        LinkedIn <FiArrowUpRight aria-hidden="true" />
                    </a>
                    <a href={profile.socials.github} target="_blank" rel="noopener noreferrer" className={styles.link}>
                        GitHub <FiArrowUpRight aria-hidden="true" />
                    </a>
                    {cv && (
                        <a href={cv.file} download className={styles.link}>
                            Mon CV <FiDownload aria-hidden="true" />
                        </a>
                    )}
                </div>

                <p className={`${styles.legal} ${styles.signature}`}>
                    <Logo className={styles.logo} />
                    © {new Date().getFullYear()} {profile.fullName}
                </p>
                <p className={`${styles.legal} ${styles.legalEnd}`}>
                    <Link href="/confidentialite#formulaire" className={styles.link}>Confidentialité</Link>
                    <CookieButton className={`${styles.link} ${styles.cookies}`} />
                </p>
            </div>
        </footer>
    );
}
