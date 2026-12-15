import RichText from '../ui/RichText';
import Reveal from './Reveal';
import styles from './Project.module.css';

/** « Les difficultés » et « Le résultat », deux blocs courts côte à côte. */
export default function ProjectOutcome({ challenges, result }) {
    if (!challenges && !result) return null;
    return (
        <section className={`container ${styles.outcome}`}>
            {challenges && (
                <Reveal className={styles.outcomeBlock}>
                    <h2 className={styles.outcomeHeading}>Les difficultés</h2>
                    <RichText text={challenges} className={styles.chapterBody} />
                </Reveal>
            )}
            {result && (
                <Reveal delay={0.08} className={styles.outcomeBlock}>
                    <h2 className={styles.outcomeHeading}>Le résultat</h2>
                    <RichText text={result} className={styles.chapterBody} />
                </Reveal>
            )}
        </section>
    );
}
