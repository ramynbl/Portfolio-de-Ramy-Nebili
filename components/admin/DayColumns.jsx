import styles from './Admin.module.css';

const short = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short', timeZone: 'UTC' });
const label = (date) => short.format(new Date(`${date}T00:00:00Z`));

/** Visiteurs par jour, avec le détail dépliable (pas de survol sur téléphone). */
export default function DayColumns({ days, sessions }) {
    const max = Math.max(...days.map((d) => d.visitors), 1);
    const highest = Math.max(...days.map((d) => d.visitors));
    return (
        <div className={styles.card}>
            <h3 className={styles.label}>Visiteurs par jour</h3>
            <div className={`${styles.columns} ${days.length > 30 ? styles.dense : ''}`} aria-hidden="true">
                {days.map((d) => (
                    <i key={d.date} style={{ height: `${(d.visitors / max) * 100}%` }} title={`${label(d.date)} : ${d.visitors}`} />
                ))}
            </div>
            <p className={styles.axis}>
                <span>{label(days[0].date)}</span>
                <span>maximum : {highest}</span>
                <span>{label(days.at(-1).date)}</span>
            </p>
            <p className={styles.muted}>{sessions.toLocaleString('fr-FR')} sessions sur la période</p>
            <details className={styles.details}>
                <summary>Voir les chiffres</summary>
                <table className={styles.table}>
                    <thead>
                        <tr>
                            <th scope="col">Jour</th>
                            <th scope="col">Visiteurs</th>
                        </tr>
                    </thead>
                    <tbody>
                        {days.map((d) => (
                            <tr key={d.date}>
                                <td>{label(d.date)}</td>
                                <td>{d.visitors}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </details>
        </div>
    );
}
