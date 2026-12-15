import Link from 'next/link';
import { FiArrowRight, FiDownload } from 'react-icons/fi';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import CareerPlan from '@/components/about/CareerPlan';
import HeroLogo3D from '@/components/about/HeroLogo3D';
import { Words, Fade, PersonalLines } from '@/components/about/TextFx';
import { getProfile } from '@/lib/content';
import styles from './AboutPage.module.css';

export const metadata = {
    title: 'À propos',
    description:
        'Ramy Nebili, chef de projet digital, produit et IA à Paris. Son parcours, de la gestion et de la relation client aux projets web, et l\'alternance recherchée, disponible immédiatement.',
    alternates: { canonical: '/about' },
};

// Le repère « aujourd'hui » du planning suit la date : page régénérée chaque jour.
export const revalidate = 86400;

function decimalYear(date) {
    const year = date.getUTCFullYear();
    const start = Date.UTC(year, 0, 1);
    return year + (date.getTime() - start) / (Date.UTC(year + 1, 0, 1) - start);
}

export default async function AboutPage() {
    const profile = await getProfile();
    const { aboutPage, formation, timeline, personal } = profile;
    const cv = profile.cvs[0];

    return (
        <>
            <Header />
            <main id="contenu" className={styles.main}>
                {/* ---------- Ouverture ---------- */}
                <section className={styles.hero}>
                    <div className={styles.heroContent}>
                        <h1 className={styles.title}><Words text={aboutPage.title} immediate delay={0.15} /></h1>
                        <Fade as="p" immediate delay={0.7} className={styles.lead}>{aboutPage.lead}</Fade>
                        <Fade immediate delay={0.95} className={styles.ctas}>
                            {cv && (
                                <a href={cv.file} download className={`${styles.btn} ${styles.btnPrimary}`}>
                                    Télécharger mon CV <FiDownload aria-hidden="true" />
                                </a>
                            )}
                            <Link href="/contact" className={`${styles.btn} ${styles.btnSecondary}`}>
                                Me contacter
                            </Link>
                        </Fade>
                    </div>
                    <HeroLogo3D />
                </section>

                {/* ---------- Parcours ---------- */}
                <section className={styles.path} aria-labelledby="parcours">
                    <h2 id="parcours" className={styles.heading}><Words text="Mon parcours, en planning" /></h2>
                    <CareerPlan steps={timeline} today={decimalYear(new Date())} />
                </section>

                {/* ---------- Recherche, sur aplat de marque ---------- */}
                <section className={styles.search} aria-labelledby="recherche" data-on-brand>
                    <div className={styles.searchMain}>
                        <h2 id="recherche" className={styles.searchTitle}>
                            <span className={styles.searchEyebrow}><Words text="Je cherche une" /></span>{' '}
                            <Words text={formation.searching.charAt(0).toLowerCase() + formation.searching.slice(1)} delay={0.2} />
                        </h2>
                        <Link href={aboutPage.searchCta.href} className={styles.searchCta}>
                            {aboutPage.searchCta.label} <FiArrowRight aria-hidden="true" />
                        </Link>
                    </div>
                    <dl className={styles.facts}>
                        <div>
                            <dt>Début</dt>
                            <dd>{formation.start}</dd>
                        </div>
                        <div>
                            <dt>Durée</dt>
                            <dd>{formation.duration}</dd>
                        </div>
                        <div>
                            <dt>Rythme</dt>
                            <dd>{formation.rhythm}</dd>
                        </div>
                        <div>
                            <dt>Lieu</dt>
                            <dd>{profile.location} et Île-de-France</dd>
                        </div>
                        <div>
                            <dt>Diplôme visé</dt>
                            <dd>{formation.diploma}, {formation.school}. {formation.rncp}</dd>
                        </div>
                    </dl>
                </section>

                {/* ---------- Côté perso ---------- */}
                <section className={styles.personal} aria-labelledby="perso">
                    <h2 id="perso" className={styles.heading}><Words text="Et à côté" /></h2>
                    <PersonalLines lines={personal} className={styles.lines} markClassName={styles.mark} />
                    <Link href="/contact" className={styles.contact}>
                        {profile.contact.title} <FiArrowRight aria-hidden="true" />
                    </Link>
                </section>
            </main>
            <Footer />
        </>
    );
}
