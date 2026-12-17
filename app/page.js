import Hero from "@/components/sections/Hero";
import About from "@/components/sections/About";
// Ancien carrousel : remettre `import Skills from "@/components/sections/Skills";` (et son JSX dans le ScrollReveal) pour revenir en arrière.
import SkillsFloors from "@/components/sections/SkillsFloors";
import ProjectsShowcase from "@/components/sections/ProjectsShowcase";
import AllProjects from "@/components/sections/AllProjects";
import Contact from "@/components/sections/Contact";
import ScrollReveal from "@/components/ui/ScrollReveal";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import Loader from "@/components/layout/Loader";
import { getProfile, getProjects, getSkills } from "@/lib/content";

export default async function Home() {
    const [profile, featured, skillsData] = await Promise.all([
        getProfile(),
        getProjects({ featured: true }),
        getSkills(),
    ]);

    return (
        <>
            <Loader />
            <Header />
            <main id="contenu">
                <div id="home">
                    <Hero
                        hero={profile.hero}
                        photo={profile.images.heroPortrait}
                        name={profile.fullName}
                    />
                </div>

                {/* Pas de ScrollReveal ici : sa transformation casserait l'épinglage. */}
                <About about={profile.about} />

                {/* Pas de ScrollReveal ici : sa transformation casserait l'épinglage. */}
                <ProjectsShowcase projects={featured} />

                <ScrollReveal>
                    <AllProjects />
                </ScrollReveal>

                {/* Hors ScrollReveal : sa transformation casserait l'épinglage. */}
                <SkillsFloors domains={skillsData.domains} />

                {/* Hors ScrollReveal : son aplat se cale sur la position de la page. */}
                <Contact
                    contact={profile.contact}
                    photo={profile.images.contactPortrait}
                    name={profile.fullName}
                />
            </main>
            <Footer tone="brand" />
        </>
    );
}
