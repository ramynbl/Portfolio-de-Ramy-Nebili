import styles from './Admin.module.css';

/** Classement en barres horizontales, du plus grand au plus petit. */
export default function BarList({ title, rows, empty = 'Rien sur la période.' }) {
    const max = Math.max(...rows.map((r) => r.value), 1);
    return (
        <div className={styles.card}>
            <h3 className={styles.label}>{title}</h3>
            {rows.length === 0 ? (
                <p className={styles.muted}>{empty}</p>
            ) : (
                <ul className={styles.bars}>
                    {rows.map((row, line) => (
                        <li key={`${line} ${row.label}`}>
                            <span className={styles.barText}>
                                <span>{row.label}</span>
                                <span>{row.value.toLocaleString('fr-FR')}</span>
                            </span>
                            <span className={styles.bar} style={{ width: `${(row.value / max) * 100}%` }} />
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
