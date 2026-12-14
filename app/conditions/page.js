import styles from '../_legal/Legal.module.css';

export const metadata = {
    title: "Conditions d'utilisation",
    robots: { index: false, follow: false },
};

export default function Conditions() {
    return (
        <main id="contenu" className={styles.main}>
            <div className={styles.wrap}>
                <h1 className={styles.title}>Conditions d'utilisation</h1>
                <p className={styles.date}>Application « Alfred » · mise à jour le 24 novembre 2026</p>

                <h2>Objet</h2>
                <p>
                    « Alfred » est un outil personnel d'assistance, développé et utilisé uniquement par Ramy Nebili. Il
                    n'est pas ouvert au public et aucun service n'est fourni à des tiers.
                </p>

                <h2>Usage</h2>
                <p>
                    L'application agit uniquement sur le compte Google de son propriétaire et à sa demande. Elle est
                    fournie telle quelle, sans garantie de disponibilité ou de résultat.
                </p>

                <h2>Données</h2>
                <p>
                    Le traitement des données est décrit dans la{' '}
                    <a href="/confidentialite">politique de confidentialité</a>.
                </p>

                <h2>Contact</h2>
                <p>
                    <a href="mailto:ramynebili@gmail.com">ramynebili@gmail.com</a>
                </p>
            </div>
        </main>
    );
}
