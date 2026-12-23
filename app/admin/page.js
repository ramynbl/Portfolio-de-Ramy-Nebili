import { adminSession, authConfigured, signIn, signOut } from '@/auth';
import styles from '@/components/admin/Admin.module.css';

async function login() {
    'use server';
    await signIn('google', { redirectTo: '/admin' });
}

async function logout() {
    'use server';
    await signOut({ redirectTo: '/admin' });
}

export default async function AdminPage({ searchParams }) {
    // Lu en premier : la page est toujours rendue à la demande.
    const { error } = await searchParams;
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
                                {error === 'AccessDenied' ? 'Ce compte n\'a pas accès.' : 'La connexion a échoué. Réessayez.'}
                            </p>
                        )}
                        <form action={login}>
                            <button type="submit" className={styles.primary}>Se connecter avec Google</button>
                        </form>
                    </>
                )}
            </main>
        );
    }

    return (
        <main id="contenu" className={styles.page}>
            <header className={styles.head}>
                <h1 className={styles.title}>Backoffice</h1>
                <form action={logout}>
                    <button type="submit" className={styles.link}>Se déconnecter</button>
                </form>
            </header>
        </main>
    );
}
