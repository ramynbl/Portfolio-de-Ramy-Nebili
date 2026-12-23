import styles from './Admin.module.css';

/** Un chiffre et son écart avec la période précédente. */
export default function Tile({ label, value, change }) {
    const arrow = { up: '▲ ', down: '▼ ', flat: '' };
    return (
        <div className={styles.card}>
            <h3 className={styles.label}>{label}</h3>
            <p className={styles.big}>{value}</p>
            {change && (
                <p className={`${styles.change} ${styles[change.direction] || ''}`}>
                    {arrow[change.direction]}
                    {change.label}
                </p>
            )}
        </div>
    );
}
