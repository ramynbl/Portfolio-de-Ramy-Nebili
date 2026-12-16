import RichText from '../ui/RichText';
import Media from './Media';
import Reveal from './Reveal';
import styles from './Project.module.css';

/**
 * Le récit du projet, en chapitres (le contexte, ce que j'ai fait, les
 * difficultés, le résultat). Chaque chapitre prend le média de la galerie
 * de même rang ; texte et image alternent de côté. Les médias restants
 * passent dans « En images ».
 */
export default function ProjectChapters({ project }) {
    const sections = project.sections || [];
    const gallery = project.gallery || [];
    // Sans galerie, on montre au moins les visuels existants.
    const pool = gallery.length
        ? gallery
        : [project.cover, project.coverMobile].filter(Boolean).map((m) => ({ ...m, span: 'half' }));

    const paired = sections.map((s, i) => ({ ...s, media: pool[i] || null }));
    const rest = pool.slice(sections.length);

    return (
        <>
            {paired.length > 0 && (
                <section className={`container ${styles.chapters}`} aria-label="Le projet en détail">
                    {paired.map((c, i) => (
                        <article key={c.heading} className={`${styles.chapter} ${i % 2 ? styles.flip : ''}`}>
                            <div className={styles.chapterText}>
                                <Reveal as="h2" className={styles.chapterHeading}>{c.heading}</Reveal>
                                <Reveal delay={0.08}>
                                    <RichText text={c.body} className={styles.chapterBody} />
                                </Reveal>
                            </div>
                            {c.media && (
                                <Reveal as="figure" delay={0.16} className={styles.chapterMedia}>
                                    <Media item={c.media} title={project.title} sizes="(max-width: 900px) 92vw, 640px" className={styles.mediaEl} />
                                    {c.media.caption && <figcaption className={styles.caption}>{c.media.caption}</figcaption>}
                                </Reveal>
                            )}
                        </article>
                    ))}
                </section>
            )}

            {rest.length > 0 && (
                <section className={`container ${styles.gallery}`}>
                    <Reveal as="h2" className={styles.galleryHeading}>En images</Reveal>
                    <div className={styles.galleryGrid}>
                        {rest.map((m, i) => (
                            <Reveal
                                as="figure"
                                key={`${m.src}-${i}`}
                                delay={(i % 2) * 0.08}
                                className={`${styles.galleryItem} ${m.span === 'full' ? styles.full : ''}`}
                            >
                                <Media
                                    item={m}
                                    title={project.title}
                                    sizes={m.span === 'full' ? '(max-width: 1200px) 92vw, 1160px' : '(max-width: 900px) 92vw, 580px'}
                                    className={styles.mediaEl}
                                />
                                {m.caption && <figcaption className={styles.caption}>{m.caption}</figcaption>}
                            </Reveal>
                        ))}
                    </div>
                </section>
            )}
        </>
    );
}
