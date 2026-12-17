import Reveal from './Reveal';
import RichText from '../ui/RichText';
import styles from './Project.module.css';

/** Le film du projet, dans son propre bloc : lecture au clic, avec le son et les sous-titres. */
export default function ProjectFilm({ film }) {
    if (!film?.src) return null;
    return (
        <section className={`container ${styles.film}`}>
            <Reveal className={styles.filmText}>
                <h2 className={styles.outcomeHeading}>{film.title}</h2>
                {film.body && <RichText text={film.body} className={styles.chapterBody} />}
            </Reveal>
            <Reveal delay={0.08}>
                <video className={styles.filmVideo} controls preload="none" playsInline poster={film.poster}>
                    <source src={film.src} type="video/mp4" />
                    {film.captions && <track kind="subtitles" src={film.captions} srcLang="fr" label="Français" default />}
                </video>
            </Reveal>
        </section>
    );
}
