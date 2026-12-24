import Link from 'next/link';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import MissingPieceLazy from '@/components/notFound/MissingPieceLazy';
import { getProfile } from '@/lib/content';
import styles from './not-found.module.css';

export const metadata = {
    title: 'Page introuvable',
};

export default async function NotFound() {
    const { notFound } = await getProfile();

    return (
        <>
            <Header />
            <main id="contenu" className={styles.main}>
                <div className={styles.intro}>
                    <h1 className={styles.title}>{notFound.title}</h1>
                    <p className={styles.text}>{notFound.text}</p>
                    <div className={styles.actions}>
                        {notFound.ctas.map((cta) => (
                            <Link key={cta.href} href={cta.href} className={`${styles.btn} ${styles[cta.variant]}`}>
                                {cta.label}
                            </Link>
                        ))}
                    </div>
                </div>

                <div className={styles.game}>
                    <MissingPieceLazy label={notFound.pieceLabel} done={notFound.done} doneStill={notFound.doneStill} />
                </div>
            </main>
            <Footer />
        </>
    );
}
