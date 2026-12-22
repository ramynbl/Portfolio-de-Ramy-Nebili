import CookieButton from '@/components/analytics/CookieButton';
import styles from '../_legal/Legal.module.css';

export const metadata = {
    title: 'Politique de confidentialité',
    robots: { index: false, follow: false },
};

export default function Confidentialite() {
    return (
        <main id="contenu" className={styles.main}>
            <div className={styles.wrap}>
                <h1 className={styles.title}>Politique de confidentialité</h1>
                <p className={styles.date}>Application « Alfred » · mise à jour le 24 novembre 2026</p>

                <h2>Qui est concerné</h2>
                <p>
                    « Alfred » est un assistant personnel conçu et utilisé par une seule personne, Ramy Nebili
                    (ramynebili.fr). Il n'est pas proposé au public et n'a pas d'autres utilisateurs.
                </p>

                <h2>Données consultées</h2>
                <p>
                    Avec l'autorisation explicite de son propriétaire, l'application accède à son propre compte Google
                    (Gmail, Google Agenda, Drive, Docs, Sheets, Contacts) afin de l'aider à trier ses mails, préparer des
                    brouillons et gérer ses rappels et événements.
                </p>

                <h2>Utilisation et partage</h2>
                <p>
                    Ces données ne sont utilisées que pour ces fonctions, pour le seul compte du propriétaire. Elles ne
                    sont ni vendues, ni partagées, ni utilisées pour de la publicité, ni transmises à des tiers, hors les
                    services techniques nécessaires au traitement demandé (par exemple un fournisseur de modèle
                    d'IA). L'utilisation des informations reçues des API Google respecte la{' '}
                    <a href="https://developers.google.com/terms/api-services-user-data-policy">
                        politique relative aux données utilisateur des services d'API Google
                    </a>
                    , y compris les exigences d'utilisation limitée.
                </p>

                <h2>Conservation et retrait de l'accès</h2>
                <p>
                    Les identifiants d'accès sont stockés sur l'infrastructure personnelle du propriétaire. L'accès peut
                    être retiré à tout moment depuis{' '}
                    <a href="https://myaccount.google.com/permissions">myaccount.google.com/permissions</a>.
                </p>

                <h2 id="formulaire">Formulaire de contact du site</h2>
                <p>
                    Le formulaire de la page <a href="/contact">Contact</a> transmet les informations saisies (nom,
                    email, message, et selon la demande l'entreprise ou le type de projet) à Ramy Nebili par email, via
                    le service d'envoi Resend (serveurs dans l'Union européenne, en Irlande). Un accusé de réception est
                    envoyé à l'adresse saisie : il ne reprend pas le message. Ces informations servent uniquement à
                    répondre et ne sont ni revendues ni utilisées pour de la prospection. Pour les faire supprimer, il
                    suffit d'écrire à l'adresse ci-dessous.
                </p>

                <h2 id="mesure">Mesure d'audience du site</h2>
                <p>
                    Ramy Nebili mesure la fréquentation de ramynebili.fr pour savoir quelles pages sont lues et
                    améliorer le site. Vercel Analytics et Speed Insights comptent les visites et la vitesse des pages
                    sans déposer de cookie.
                </p>
                <p>
                    Google Analytics n'est chargé qu'après votre accord. Il dépose alors des cookies (13 mois au plus)
                    et enregistre les pages vues et quelques actions : clic de contact, téléchargement du CV, lancement
                    d'une démo, ouverture d'un projet ou d'un de ses liens. Les données sont traitées par Google, qui
                    peut les transférer hors de l'Union européenne, et conservées 14 mois. La publicité et les signaux
                    Google sont désactivés. Votre choix est redemandé au bout de six mois.
                </p>
                <p>
                    Vous pouvez changer d'avis à tout moment : <CookieButton />.
                </p>

                <h2>Contact</h2>
                <p>
                    <a href="mailto:ramynebili@gmail.com">ramynebili@gmail.com</a>
                </p>
            </div>
        </main>
    );
}
