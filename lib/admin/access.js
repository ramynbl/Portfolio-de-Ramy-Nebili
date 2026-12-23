// Règle d'accès au backoffice : une seule adresse Google, vérifiée.

const clean = (email) => String(email ?? '').trim().toLowerCase();

export function isAllowed({ email, emailVerified }, adminEmail) {
    return emailVerified === true && clean(adminEmail) !== '' && clean(email) === clean(adminEmail);
}
