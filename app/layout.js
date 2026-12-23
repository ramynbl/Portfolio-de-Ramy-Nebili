import { Lexend, DM_Sans } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import Providers from "@/components/providers/Providers";
import PageTransition from "@/components/layout/PageTransition";
import Consent from "@/components/analytics/Consent";
import SiteOnly from "@/components/layout/SiteOnly";
import { BRAND_BOOT } from "@/lib/brandColors";
import { getSiteSettings } from "@/lib/content";
import { LOADER_BOOT } from "@/lib/loader";
import "./globals.css";

// Titres : Lexend. Corps : DM Sans (géométrique, remplace l'ancien import
// non licencié de « Google Sans » depuis un CDN tiers).
const lexend = Lexend({
    subsets: ["latin"],
    variable: "--font-lexend",
    display: "swap",
});

const dmSans = DM_Sans({
    subsets: ["latin"],
    variable: "--font-dm-sans",
    display: "swap",
});

// Couleur de la barre du navigateur mobile, alignée sur le fond du site.
export const viewport = { themeColor: "#000000" };

export async function generateMetadata() {
    const site = await getSiteSettings();
    return {
        metadataBase: new URL(site.url),
        title: {
            default: site.title,
            template: `%s | ${site.name}`,
        },
        description: site.description,
        keywords: site.keywords,
        authors: [{ name: site.name, url: site.url }],
        openGraph: {
            type: "website",
            locale: "fr_FR",
            url: site.url,
            siteName: site.name,
            title: site.title,
            description: site.description,
        },
        twitter: {
            card: "summary_large_image",
            title: site.title,
            description: site.description,
        },
        robots: { index: true, follow: true },
        ...(site.googleVerification && { verification: { google: site.googleVerification } }),
    };
}

export default function RootLayout({ children }) {
    return (
        // suppressHydrationWarning : LOADER_BOOT pose data-loader sur <html> avant React.
        <html lang="fr" className={`${lexend.variable} ${dmSans.variable}`} suppressHydrationWarning>
            <head>
                <script dangerouslySetInnerHTML={{ __html: LOADER_BOOT }} />
                <script dangerouslySetInnerHTML={{ __html: BRAND_BOOT }} />
            </head>
            <body>
                <a href="#contenu" className="skip-link">Aller au contenu</a>
                <Providers>
                    {children}
                </Providers>
                <SiteOnly>
                    <PageTransition />
                    <Consent />
                    <Analytics />
                    <SpeedInsights />
                </SiteOnly>
            </body>
        </html>
    );
}
