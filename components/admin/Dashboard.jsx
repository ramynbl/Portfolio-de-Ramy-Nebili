import Link from 'next/link';
import BarList from './BarList';
import DayColumns from './DayColumns';
import Tile from './Tile';
import { pageLabel } from '@/lib/admin/labels';
import { delta, positionDelta } from '@/lib/admin/period';
import styles from './Admin.module.css';

const number = (value) => value.toLocaleString('fr-FR');
const position = (value) => (value == null ? '-' : value.toFixed(1).replace('.', ','));

function Unavailable() {
    return <p className={`${styles.card} ${styles.muted}`}>Ces chiffres ne sont pas disponibles pour le moment.</p>;
}

function Table({ title, head, rows }) {
    return (
        <div className={styles.card}>
            {rows.length === 0 ? (
                <>
                    <h3 className={styles.label}>{title}</h3>
                    <p className={styles.muted}>Rien sur la période.</p>
                </>
            ) : (
                <table className={styles.table}>
                    <caption className={styles.label}>{title}</caption>
                    <thead>
                        <tr>
                            {head.map((h) => (
                                <th key={h} scope="col">{h}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {rows.map(([key, ...cells], line) => (
                            <tr key={`${line} ${key}`}>
                                <td>{key}</td>
                                {cells.map((cell, i) => (
                                    <td key={head[i + 1]}>{cell}</td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    );
}

/** Le tableau de bord : une seule page, quatre chiffres clés puis le détail. */
export default function Dashboard({ days, ga, search, projects }) {
    const site = ga.status === 'ok' ? ga.value.data : null;
    const methods = ga.status === 'ok' ? ga.value.methods : null;
    const google = search.status === 'ok' ? search.value : null;
    const title = (slug) => projects.find((p) => p.slug === slug)?.title || slug;
    const pageName = (path) => pageLabel(path, projects);
    const tile = (label, pair) => (
        <Tile label={label} value={pair ? number(pair.current) : '-'} change={pair && delta(pair.current, pair.previous)} />
    );

    return (
        <>
            <nav className={styles.periods} aria-label="Période">
                {[7, 28, 90].map((n) => (
                    <Link key={n} href={`/admin?periode=${n}`} aria-current={n === days ? 'true' : undefined} scroll={false}>
                        {n} jours
                    </Link>
                ))}
            </nav>
            <p className={styles.muted}>Comparé aux {days} jours précédents</p>

            <div className={styles.tiles}>
                {tile('Visiteurs', site?.visitors)}
                {tile('CV téléchargés', site?.cv)}
                {tile('Contacts', site?.contacts)}
                {tile('Clics Google', google?.clicks)}
            </div>

            <section>
                <h2 className={styles.section}>Visites</h2>
                {site ? (
                    <>
                        <DayColumns days={site.daily} sessions={site.sessions.current} />
                        <BarList title="D'où ils viennent (visiteurs)" rows={site.sources} />
                        <BarList title="Pages les plus vues" rows={site.pages.map((p) => ({ ...p, label: pageName(p.label) }))} />
                    </>
                ) : (
                    <Unavailable />
                )}
            </section>

            <section>
                <h2 className={styles.section}>Recrutement</h2>
                {site ? (
                    <>
                        <BarList
                            title="Contacts par moyen"
                            rows={methods || []}
                            empty={methods ? undefined : 'Déclare la dimension method dans GA4.'}
                        />
                        <BarList title="CV téléchargés, par page" rows={site.cvByPage.map((p) => ({ ...p, label: pageName(p.label) }))} />
                    </>
                ) : (
                    <Unavailable />
                )}
            </section>

            <section>
                <h2 className={styles.section}>Google</h2>
                {google ? (
                    <>
                        <div className={styles.tiles}>
                            {tile('Impressions', google.impressions)}
                            <Tile
                                label="Position moyenne"
                                value={position(google.position.current)}
                                change={positionDelta(google.position.current, google.position.previous)}
                            />
                        </div>
                        <Table
                            title="Recherches tapées"
                            head={['Recherche', 'Clics', 'Position']}
                            rows={google.queries.map((q) => [q.query, q.clicks, position(q.position)])}
                        />
                        <Table
                            title="Pages trouvées sur Google"
                            head={['Page', 'Clics', 'Position']}
                            rows={google.pages.map((p) => [pageName(p.page), p.clicks, position(p.position)])}
                        />
                    </>
                ) : (
                    <Unavailable />
                )}
            </section>

            <section>
                <h2 className={styles.section}>Projets</h2>
                {site ? (
                    <Table
                        title="Intérêt par projet"
                        head={['Projet', 'Vues', 'Démos', 'Clics']}
                        rows={site.projects.map((p) => [title(p.slug), p.views, p.demos, p.clicks])}
                    />
                ) : (
                    <Unavailable />
                )}
            </section>

            <footer className={`${styles.muted} ${styles.foot}`}>
                Google Analytics ne compte que les visiteurs qui acceptent le bandeau. Ses chiffres s&apos;arrêtent à
                hier, ceux de Search Console à il y a trois jours. Actualisation environ toutes les heures.
            </footer>
        </>
    );
}
