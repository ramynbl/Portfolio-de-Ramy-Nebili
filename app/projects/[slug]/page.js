import { notFound } from 'next/navigation';
import Link from 'next/link';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import ProjectHero from '@/components/project/ProjectHero';
import ProjectFacts from '@/components/project/ProjectFacts';
import ProjectChapters from '@/components/project/ProjectChapters';
import ProjectVideos from '@/components/project/ProjectVideos';
import ProjectFilm from '@/components/project/ProjectFilm';
import ProjectArt from '@/components/project/ProjectArt';
import ProjectProcess from '@/components/project/ProjectProcess';
import ProjectOutcome from '@/components/project/ProjectOutcome';
import ProjectNext from '@/components/project/ProjectNext';
import ScrollProgress from '@/components/project/ScrollProgress';
import ProjectStory from '@/components/project/story/ProjectStory';
import { getProjectBySlug, getProjectSlugs, getAdjacentProjects, getSiteSettings } from '@/lib/content';
import { plainText } from '@/components/ui/RichText';

export async function generateStaticParams() {
    const slugs = await getProjectSlugs();
    return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }) {
    const { slug } = await params;
    const [project, site] = await Promise.all([getProjectBySlug(slug), getSiteSettings()]);
    if (!project) return { title: 'Projet introuvable' };

    const description = project.seo?.description || plainText(project.tagline || project.summary);
    const seoTitle = project.seo?.title || project.title;
    const image = project.thumbnail?.src || (project.cover?.type === 'image' ? project.cover.src : project.cover?.poster);

    return {
        title: seoTitle,
        description,
        alternates: { canonical: `${site.url}/projects/${project.slug}` },
        openGraph: {
            title: `${seoTitle} | ${site.name}`,
            description,
            url: `${site.url}/projects/${project.slug}`,
            type: 'article',
            images: image ? [{ url: image }] : undefined,
        },
    };
}

export default async function ProjectPage({ params }) {
    const { slug } = await params;
    const project = await getProjectBySlug(slug);
    if (!project) notFound();

    const { next } = await getAdjacentProjects(slug);

    return (
        <>
            <Header />
            <main id="contenu">
                <ProjectHero key={project.slug} project={project} />
                <ProjectFacts project={project} />
                {project.story ? (
                    <ProjectStory project={project} />
                ) : (
                    <>
                        {project.live && <ProjectVideos url={project.links?.live} title={project.title} mobileShot={project.live.mobileShot} posters={project.live.posters} />}
                        {project.process?.length ? (
                            <>
                                <ProjectProcess steps={project.process} title={project.title} heading={project.processHeading} />
                                {project.art && <ProjectArt data={project.art} />}
                                <ProjectFilm film={project.film} />
                                <ProjectOutcome challenges={project.challenges} result={project.result} />
                            </>
                        ) : (
                            <ProjectChapters project={project} />
                        )}
                    </>
                )}
                <ProjectNext project={next} />
                <p className="container" style={{ padding: '1.5rem 0 3rem', opacity: 0.8 }}>
                    <Link href="/about">Le parcours de Ramy Nebili</Link> · <Link href="/contact">Alternance ou projet web : me contacter</Link>
                </p>
            </main>
            <Footer />
            <ScrollProgress />
        </>
    );
}
