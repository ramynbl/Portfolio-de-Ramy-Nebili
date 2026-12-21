import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import ContactEntries from '@/components/contact/ContactEntries';
import { getProfile, getSkills } from '@/lib/content';
import styles from './ContactPage.module.css';

export const metadata = {
    title: 'Contact, alternance ou freelance site web et UX',
    description:
        'Vous recrutez en alternance ou vous avez un projet web ? Écrivez à Ramy Nebili, chef de projet digital à Paris, disponible immédiatement.',
    alternates: { canonical: '/contact' },
};

/**
 * `?pour=recrutement` ou `?pour=projet` ouvre directement la bonne entrée.
 * `envoye=1` ou `erreur=1` : retour d'un envoi sans JavaScript (route /api/contact).
 */
export default async function ContactPage({ searchParams }) {
    const [{ pour, envoye, erreur }, profile, skills] = await Promise.all([searchParams, getProfile(), getSkills()]);
    const { entries } = profile.contact;
    const initial = entries.some((e) => e.id === pour) ? pour : entries[0].id;
    const initialStatus = envoye === '1' ? 'sent' : erreur === '1' ? 'error' : 'idle';

    return (
        <>
            <Header />
            <main id="contenu" className={styles.main}>
                {/* `key` : un lien vers l'autre entrée repart de l'adresse. */}
                <ContactEntries
                    key={initial}
                    initial={initial}
                    initialStatus={initialStatus}
                    contact={profile.contact}
                    email={profile.email}
                    location={profile.location}
                    formation={profile.formation}
                    linkedin={profile.socials.linkedin}
                    cv={profile.cvs[0]}
                    domains={skills.domains.map((d) => d.title)}
                />
            </main>
            <Footer />
        </>
    );
}
