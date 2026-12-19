import { ImageResponse } from 'next/og';
import { getSiteSettings, getProfile } from '@/lib/content';
import { LOGO_PATH, LOGO_VIEWBOX } from '@/components/ui/Logo';

// Image de partage (LinkedIn, Slack, iMessage), générée au build.
// Aplat or, grand R noir qui déborde en bas à droite (même place que dans le menu mobile).
export const alt = 'Ramy Nebili, chef de projet digital, produit et IA';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const INK = '#0c0c0c';
const GOLD = '#faaa0e';

// Satori ne lit ni le woff2 ni les polices de next/font : on récupère le TTF de Google Fonts.
// Si le réseau manque au build, l'image sort avec la police par défaut plutôt que d'échouer.
async function loadFont(family, weight) {
    try {
        const css = await fetch(`https://fonts.googleapis.com/css2?family=${family}:wght@${weight}`).then((r) => r.text());
        const url = css.match(/src: url\((.+?)\) format\('(?:truetype|opentype)'\)/)?.[1];
        if (!url) return null;
        return { name: family.replace(/\+/g, ' '), data: await fetch(url).then((r) => r.arrayBuffer()), weight, style: 'normal' };
    } catch {
        return null;
    }
}

export default async function OpenGraphImage() {
    const [site, profile, lexend, dmSans] = await Promise.all([
        getSiteSettings(),
        getProfile(),
        loadFont('Lexend', 600),
        loadFont('DM+Sans', 400),
    ]);
    const fonts = [lexend, dmSans].filter(Boolean);

    return new ImageResponse(
        (
            <div
                style={{
                    width: '100%',
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    position: 'relative',
                    padding: 72,
                    background: GOLD,
                    color: INK,
                    fontFamily: 'DM Sans',
                }}
            >
                <svg
                    width="640"
                    height="629"
                    viewBox={LOGO_VIEWBOX}
                    fill={INK}
                    style={{ position: 'absolute', right: -150, bottom: -110 }}
                >
                    <path d={LOGO_PATH} />
                    <circle cx="1090.017" cy="964.767" r="91.914" />
                </svg>

                <div style={{ display: 'flex', fontFamily: 'Lexend', fontSize: 30, fontWeight: 600 }}>{profile.fullName}</div>

                <div
                    style={{
                        display: 'flex',
                        marginTop: 96,
                        maxWidth: 720,
                        fontFamily: 'Lexend',
                        fontSize: 76,
                        fontWeight: 600,
                        lineHeight: 1,
                        letterSpacing: -2.6,
                    }}
                >
                    Votre web, de l’idée à la mise en ligne.
                </div>
                <div style={{ display: 'flex', marginTop: 26, fontSize: 30, color: 'rgba(12,12,12,0.75)' }}>
                    Chef de projet digital, produit et IA
                </div>

                <div style={{ display: 'flex', alignItems: 'center', position: 'absolute', left: 72, bottom: 64, fontSize: 24 }}>
                    <div style={{ width: 14, height: 14, borderRadius: 7, background: INK, marginRight: 14 }} />
                    Disponible immédiatement · {site.url.replace(/^https?:\/\//, '')}
                </div>
            </div>
        ),
        { ...size, ...(fonts.length ? { fonts } : {}) }
    );
}
