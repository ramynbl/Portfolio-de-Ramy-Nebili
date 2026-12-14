import ProjectsPage from "@/components/projects/ProjectsPage";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { getProjects } from "@/lib/content";

export const metadata = {
    title: 'Projets',
    description: 'Les projets de Ramy Nebili : refontes de sites, produits et outils, avec son rôle sur chacun.',
    alternates: { canonical: '/projects' },
};

export default async function Projects() {
    const projects = await getProjects();

    return (
        <>
            <Header />
            <main id="contenu">
                <ProjectsPage projects={projects} />
            </main>
            <Footer />
        </>
    );
}
