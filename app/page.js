import Hero from "@/components/sections/Hero";
import About from "@/components/sections/About";
// Ancien carrousel : remettre `import Skills from "@/components/sections/Skills";` (et son JSX dans le ScrollReveal) pour revenir en arrière.
import SkillsFloors from "@/components/sections/SkillsFloors";
import ProjectsShowcase from "@/components/sections/ProjectsShowcase";
import OtherProjects from "@/components/sections/OtherProjects";
import Contact from "@/components/sections/Contact";
import ScrollReveal from "@/components/ui/ScrollReveal";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import Loader from "@/components/layout/Loader";
import { getProfile, getProjects, getSkills, getSiteSettings } from "@/lib/content";

export const metadata = {
    title: { absolute: "Ramy Nebili, chef de projet digital, produit et IA" },
    alternates: { canonical: "/" },
};

/** Fiche « qui est Ramy » lue par Google (données structurées schema.org). */
function personJsonLd(site, profile) {
    return {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "Person",
                "@id": `${site.url}/#ramy`,
                name: profile.fullName,
                url: site.url,
                image: `${site.url}${profile.images.heroPortrait}`,
                jobTitle: "Chef de projet digital, produit et IA",
                address: { "@type": "PostalAddress", addressLocality: profile.location, addressCountry: "FR" },
                sameAs: Object.values(profile.socials),
                knowsAbout: ["Gestion de projet digital", "Gestion de produit", "Intelligence artificielle", "Automatisation IA", "UX design", "UI design", "Marketing digital", "SEO"],
            },
            {
                "@type": "WebSite",
                "@id": `${site.url}/#site`,
                url: site.url,
                name: site.name,
                inLanguage: "fr-FR",
                publisher: { "@id": `${site.url}/#ramy` },
            },
        ],
    };
}

export default async function Home() {
    const [site, profile, featured, others, skillsData] = await Promise.all([
        getSiteSettings(),
        getProfile(),
        getProjects({ featured: true }),
        getProjects({ featured: false }),
        getSkills(),
    ]);

    return (
        <>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd(site, profile)).replace(/</g, "\\u003c") }}
            />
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

                <OtherProjects projects={others} />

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
