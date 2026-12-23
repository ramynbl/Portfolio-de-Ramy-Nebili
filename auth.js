/**
 * Connexion au backoffice (/admin) avec un compte Google.
 *
 * Aucune clé de compte de service : les chiffres sont lus avec les accès en
 * lecture seule que la personne connectée accorde à Google.
 *
 * Variables d'environnement, à saisir dans Vercel et dans .env.local :
 *   AUTH_SECRET                          secret des sessions (openssl rand -base64 32)
 *   AUTH_GOOGLE_ID, AUTH_GOOGLE_SECRET   identifiant OAuth « Application Web »
 *   ADMIN_EMAIL                          seule adresse autorisée
 *   AUTH_TRUST_HOST=true                 en local seulement
 * Lecture des chiffres (lib/admin/data.js) :
 *   GA4_PROPERTY_ID (numérique), SEARCH_CONSOLE_SITE_URL (https://ramynebili.fr/)
 */
import NextAuth from 'next-auth';
import Google from 'next-auth/providers/google';
import { isAllowed } from '@/lib/admin/access';
import { hasScopes, SCOPES } from '@/lib/admin/tokens';

export const authConfigured = () =>
    Boolean(process.env.AUTH_SECRET && process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET && process.env.ADMIN_EMAIL);

export const { auth, handlers, signIn, signOut } = NextAuth({
    providers: [
        Google({
            // « offline » et « consent » : Google redonne à chaque connexion de quoi renouveler l'accès.
            authorization: { params: { scope: ['openid', 'email', 'profile', ...SCOPES].join(' '), access_type: 'offline', prompt: 'consent' } },
        }),
    ],
    pages: { signIn: '/admin', error: '/admin' },
    // Google coupe l'autorisation au bout de 7 jours tant que l'application est « en test ».
    session: { maxAge: 7 * 24 * 60 * 60 },
    callbacks: {
        signIn({ profile, account }) {
            if (!isAllowed({ email: profile?.email, emailVerified: profile?.email_verified }, process.env.ADMIN_EMAIL)) return false;
            return hasScopes(account?.scope) || '/admin?error=MissingScope';
        },
        // Les jetons restent dans le cookie chiffré : ils ne passent jamais dans la session.
        jwt({ token, account }) {
            if (!account) return token;
            return { ...token, accessToken: account.access_token, refreshToken: account.refresh_token, expiresAt: account.expires_at };
        },
    },
});

/** La session si elle appartient toujours à l'adresse autorisée, sinon null. */
export async function adminSession() {
    if (!authConfigured()) return null;
    const session = await auth();
    // L'adresse a été vérifiée à la connexion ; on la recompare à chaque lecture.
    return session && isAllowed({ email: session.user?.email, emailVerified: true }, process.env.ADMIN_EMAIL) ? session : null;
}
