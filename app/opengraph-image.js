import { ImageResponse } from 'next/og';
import { getSiteSettings, getProfile } from '@/lib/content';
import { LOGO_PATH, LOGO_VIEWBOX } from '@/components/ui/Logo';

// Image de partage (LinkedIn, Slack, iMessage), générée au build.
export const alt = 'Ramy Nebili, chef de projet digital';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function OpenGraphImage() {
    const [site, profile] = await Promise.all([getSiteSettings(), getProfile()]);

    return new ImageResponse(
        (
            <div
                style={{
                    width: '100%',
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    padding: 72,
                    background: '#0c0c0c',
                    color: '#fff',
                    fontFamily: 'sans-serif',
                }}
            >
                <div style={{ display: 'flex', alignItems: 'center', gap: 20, fontSize: 36, fontWeight: 700 }}>
                    <svg width="56" height="55" viewBox={LOGO_VIEWBOX} fill="#e9b44c">
                        <path d={LOGO_PATH} />
                        <circle cx="1090.017" cy="964.767" r="91.914" />
                    </svg>
                    {profile.fullName}
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
                    <div
                        style={{
                            display: 'flex',
                            alignSelf: 'flex-start',
                            padding: '10px 22px',
                            borderRadius: 999,
                            border: '1px solid rgba(255,255,255,0.25)',
                            background: 'rgba(255,255,255,0.06)',
                            fontSize: 26,
                            color: 'rgba(255,255,255,0.9)',
                        }}
                    >
                        Chef de projet digital, produit et IA · Disponible immédiatement
                    </div>
                    <div style={{ fontSize: 68, fontWeight: 800, lineHeight: 1.05, letterSpacing: -2, maxWidth: 1000 }}>
                        Votre web, de l’idée à la mise en ligne.
                    </div>
                    <div style={{ fontSize: 29, color: 'rgba(255,255,255,0.7)', lineHeight: 1.4, maxWidth: 980 }}>
                        Gestion de projet · Produit · UX · IA
                    </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 26, color: 'rgba(255,255,255,0.55)' }}>
                    <span>{site.url.replace(/^https?:\/\//, '')}</span>
                    <span>{profile.location}</span>
                </div>
            </div>
        ),
        { ...size }
    );
}
