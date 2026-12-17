import Link from 'next/link';
import { FaArrowRight } from 'react-icons/fa';
import styles from './OtherProjects.module.css';

/** Sous les grandes cartes de la home : un seul bouton vers tous les projets. */
export default function AllProjects() {
    return (
        <section className={styles.section} aria-label="Tous les projets">
            <div className={styles.ctaContainer} style={{ marginTop: 0 }}>
                <Link href="/projects" className={styles.ctaButton}>
                    Voir tous les projets <FaArrowRight className={styles.ctaIcon} aria-hidden="true" />
                </Link>
            </div>
        </section>
    );
}
