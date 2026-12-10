import Image from 'next/image';
import Link from 'next/link';
import { FiArrowRight, FiDownload } from 'react-icons/fi';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import CareerPlan from '@/components/about/CareerPlan';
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
            <main className={styles.main}>
                {/* ---------- Ouverture ---------- */}
                <section className={styles.hero}>
                    <div className={styles.heroContent}>
                        <h1 className={styles.title}>{aboutPage.title}</h1>
                        <p className={styles.lead}>{aboutPage.lead}</p>
                        <div className={styles.ctas}>
                            {cv && (
                                <a href={cv.file} download className={`${styles.btn} ${styles.btnPrimary}`}>
                                    Télécharger mon CV <FiDownload aria-hidden="true" />
                                </a>
                            )}
                            <Link href="/contact" className={`${styles.btn} ${styles.btnSecondary}`}>
                                Me contacter
                            </Link>
                        </div>
                    </div>
                    <div className={styles.visual}>
                        <div className={styles.photoWrap}>
                            <Image
                                src={profile.images.portrait}
                                alt={`Portrait de ${profile.fullName}`}
                                fill
                                sizes="(max-width: 900px) 90vw, 42vw"
                                className={styles.photo}
                                preload
                            />
                        </div>
                    </div>
                </section>

                {/* ---------- Parcours ---------- */}
                <section className={styles.path} aria-labelledby="parcours">
                    <h2 id="parcours" className={styles.heading}>Mon parcours, en planning</h2>
                    <CareerPlan steps={timeline} today={decimalYear(new Date())} />
                </section>

                {/* ---------- Recherche, sur aplat de marque ---------- */}
                <section className={styles.search} aria-labelledby="recherche" data-on-brand>
                    <div className={styles.searchMain}>
                        <h2 id="recherche" className={styles.searchTitle}>
                            <span>Je cherche</span> {formation.searching}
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
                    <h2 id="perso" className={styles.heading}>Et à côté</h2>
                    <div className={styles.lines}>
                        {personal.map((line) => (
                            <p key={line[0].text}>
                                {line.map((segment) =>
                                    segment.mark ? (
                                        <span key={segment.text} className={styles.mark}>{segment.text}</span>
                                    ) : (
                                        segment.text
                                    )
                                )}
                            </p>
                        ))}
                    </div>
                    <Link href="/contact" className={styles.contact}>
                        {profile.contact.title} <FiArrowRight aria-hidden="true" />
                    </Link>
                </section>
            </main>
            <Footer />
        </>
    );
}
