// Appels aux API Google avec le jeton de la personne connectée. Serveur uniquement.
export function apiPost(accessToken, send = fetch) {
    return async (url, body) => {
        const response = await send(url, {
            method: 'POST',
            headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
        });
        if (!response.ok) {
            const detail = (await response.text()).slice(0, 300);
            throw Object.assign(new Error(`Google ${response.status} : ${detail}`), { status: response.status });
        }
        return response.json();
    };
}
