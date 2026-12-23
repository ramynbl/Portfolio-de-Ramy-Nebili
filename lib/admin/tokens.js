// Jetons Google de la personne connectée : lecture seule, gardés dans le cookie
// chiffré de session, jamais envoyés au navigateur en clair.

export const SCOPES = [
    'https://www.googleapis.com/auth/analytics.readonly',
    'https://www.googleapis.com/auth/webmasters.readonly',
];

/** Google laisse décocher chaque accès : les deux sont nécessaires. */
export function hasScopes(scope) {
    const granted = String(scope ?? '').split(' ');
    return SCOPES.every((s) => granted.includes(s));
}

/**
 * Un jeton d'accès valide, ou null s'il faut se reconnecter.
 * Une panne de Google lève une erreur : se reconnecter n'y changerait rien.
 */
export async function accessTokenFor(token, { clientId, clientSecret, now = Date.now(), fetch: send = fetch }) {
    if (token?.accessToken && token.expiresAt * 1000 > now + 60_000) return token.accessToken;
    if (!token?.refreshToken) return null;

    const response = await send('https://oauth2.googleapis.com/token', {
        method: 'POST',
        body: new URLSearchParams({
            client_id: clientId,
            client_secret: clientSecret,
            grant_type: 'refresh_token',
            refresh_token: token.refreshToken,
        }),
    });
    const body = await response.json();
    if (body.error === 'invalid_grant') return null;
    if (!response.ok) throw new Error(`Google ${response.status} : renouvellement refusé`);
    return body.access_token;
}
