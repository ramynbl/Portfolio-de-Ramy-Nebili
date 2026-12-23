import { adminSession, authConfigured, signIn, signOut } from '@/auth';
import styles from '@/components/admin/Admin.module.css';
import Dashboard from '@/components/admin/Dashboard';
import { readDashboard } from '@/lib/admin/data';
import { parsePeriod } from '@/lib/admin/period';
import { getProjects } from '@/lib/content';

async function login() {
    'use server';
    await signIn('google', { redirectTo: '/admin' });
}

const ERRORS = {
    AccessDenied: 'Ce compte n\'a pas accès.',
    MissingScope: 'Cochez les deux accès en lecture (Analytics et Search Console), puis réessayez.',
};

const LoginButton = ({ label }) => (
    <form action={login}>
        <button type="submit" className={styles.primary}>{label}</button>
    </form>
);

async function logout() {
    'use server';
    await signOut({ redirectTo: '/admin' });
}

export default async function AdminPage({ searchParams }) {
    // Lu en premier : la page est toujours rendue à la demande.
    const { error, periode } = await searchParams;
    const session = await adminSession();

    if (!session) {
        return (
            <main id="contenu" className={styles.page}>
                <h1 className={styles.title}>Backoffice</h1>
                {!authConfigured() ? (
                    <p className={styles.muted}>La connexion n&apos;est pas encore configurée.</p>
                ) : (
                    <>
                        {error && (
                            <p className={styles.alert} role="alert">
                                {ERRORS[error] || 'La connexion a échoué. Réessayez.'}
                            </p>
                        )}
                        <LoginButton label="Se connecter avec Google" />
                    </>
                )}
            </main>
        );
    }

    const days = parsePeriod(periode);
    const [sources, projects] = await Promise.all([readDashboard(days), getProjects({ includeArchived: true })]);

    return (
        <main id="contenu" className={styles.page}>
            <header className={styles.head}>
                <h1 className={styles.title}>Backoffice</h1>
                <form action={logout}>
                    <button type="submit" className={styles.link}>Se déconnecter</button>
                </form>
            </header>
            {sources?.expired ? (
                <>
                    <p className={styles.alert} role="alert">Votre autorisation Google a expiré.</p>
                    <LoginButton label="Se reconnecter à Google" />
                </>
            ) : (
                sources && <Dashboard days={days} ga={sources.ga} search={sources.search} projects={projects} />
            )}
        </main>
    );
}
