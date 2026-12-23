// Appels aux API Google avec le compte de service (lecture seule). Serveur uniquement.
import { JWT } from 'google-auth-library';

/** La clé collée dans Vercel peut porter des guillemets et des « \n » écrits. */
export function normalizeKey(raw) {
    return String(raw ?? '')
        .replace(/^\s*"/, '')
        .replace(/"\s*$/, '')
        .replace(/\\n/g, '\n');
}

export async function googlePost(url, body, scope) {
    const client = new JWT({
        email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
        key: normalizeKey(process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY),
        scopes: [scope],
    });
    const { access_token: token } = await client.authorize();
    const response = await fetch(url, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
    });
    if (!response.ok) {
        const detail = (await response.text()).slice(0, 300);
        throw Object.assign(new Error(`Google ${response.status} : ${detail}`), { status: response.status });
    }
    return response.json();
}
