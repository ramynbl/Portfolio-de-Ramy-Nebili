/**
 * Connexion au backoffice (/admin) avec un compte Google.
 *
 * Variables d'environnement, à saisir dans Vercel et dans .env.local :
 *   AUTH_SECRET                          secret des sessions (openssl rand -base64 32)
 *   AUTH_GOOGLE_ID, AUTH_GOOGLE_SECRET   identifiant OAuth « Application Web »
 *   ADMIN_EMAIL                          seule adresse autorisée
 *   AUTH_TRUST_HOST=true                 en local seulement
 * Lecture des chiffres (lib/admin/google.js et lib/admin/data.js) :
 *   GOOGLE_SERVICE_ACCOUNT_EMAIL, GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY
 *   GA4_PROPERTY_ID (numérique), SEARCH_CONSOLE_SITE_URL (https://ramynebili.fr/)
 */
import NextAuth from 'next-auth';
import Google from 'next-auth/providers/google';
import { isAllowed } from '@/lib/admin/access';

export const authConfigured = () =>
    Boolean(process.env.AUTH_SECRET && process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET && process.env.ADMIN_EMAIL);

export const { auth, handlers, signIn, signOut } = NextAuth({
    providers: [Google],
    pages: { signIn: '/admin', error: '/admin' },
    callbacks: {
        signIn({ profile }) {
            return isAllowed({ email: profile?.email, emailVerified: profile?.email_verified }, process.env.ADMIN_EMAIL);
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
