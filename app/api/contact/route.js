/**
 * POST /api/contact : envoi du formulaire de la page /contact via Resend.
 *
 * - Avec JavaScript : le formulaire envoie du JSON et lit une réponse JSON.
 * - Sans JavaScript : envoi classique du navigateur, puis redirection vers
 *   /contact avec `envoye=1` (ou `erreur=1`).
 *
 * Variable d'environnement : RESEND_API_KEY (clé « Sending access » limitée
 * au domaine ramynebili.fr). Sans clé, la route répond une erreur propre et le
 * formulaire propose l'email direct.
 */
import { createHash } from 'node:crypto';
import { getProfile, getSiteSettings } from '@/lib/content';
import { ownerEmail, visitorEmail } from '@/lib/emails';

const FROM_OWNER = 'Formulaire ramynebili.fr <contact@ramynebili.fr>';
const FROM_VISITOR = 'Ramy Nebili <contact@ramynebili.fr>';
const RESEND_URL = 'https://api.resend.com/emails';

const LIMITS = { nom: 120, entreprise: 120, email: 200, message: 5000 };
const EMAIL_RE = /^[^\s@<>()",;:]+@[^\s@<>()",;:]+\.[^\s@<>()",;:]{2,}$/;

// Limite des envois répétés, par adresse IP : 5 envois par tranche de 10 minutes.
// Mémoire propre à chaque instance du serveur : un garde-fou, pas un rempart.
const WINDOW = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const hits = new Map();

function tooMany(ip) {
    const now = Date.now();
    const recent = (hits.get(ip) || []).filter((t) => now - t < WINDOW);
    recent.push(now);
    hits.set(ip, recent);
    if (hits.size > 1000) {
        for (const [key, times] of hits) if (times.every((t) => now - t >= WINDOW)) hits.delete(key);
    }
    return recent.length > MAX_PER_WINDOW;
}

/** Texte d'une ligne : sans retour à la ligne (sujets d'email), espaces réduits. */
const oneLine = (v) => String(v ?? '').replace(/[\r\n\t]+/g, ' ').replace(/\s{2,}/g, ' ').trim();

async function readFields(request) {
    const type = request.headers.get('content-type') || '';
    if (type.includes('application/json')) {
        const json = await request.json().catch(() => ({}));
        return { fields: json && typeof json === 'object' ? json : {}, wantsJson: true };
    }
    const form = await request.formData().catch(() => null);
    return { fields: form ? Object.fromEntries(form) : {}, wantsJson: false };
}

function validate(fields, contact) {
    const entry = contact.entries.find((e) => e.id === fields.pour);
    if (!entry) return { error: 'invalid' };

    const nom = oneLine(fields.nom);
    const email = oneLine(fields.email);
    const message = String(fields.message ?? '').replace(/\r\n/g, '\n').trim();

    if (!nom || nom.length > LIMITS.nom) return { error: 'invalid', entry };
    if (!email || email.length > LIMITS.email || !EMAIL_RE.test(email)) return { error: 'invalid', entry };
    if (!message || message.length > LIMITS.message) return { error: 'invalid', entry };

    let detail = null;
    if (entry.id === 'recrutement') {
        const entreprise = oneLine(fields.entreprise);
        if (!entreprise || entreprise.length > LIMITS.entreprise) return { error: 'invalid', entry };
        detail = { label: 'Entreprise', value: entreprise };
    } else {
        const type = oneLine(fields.type);
        detail = { label: 'Type de projet', value: contact.projectTypes.includes(type) ? type : 'Autre' };
    }

    return { entry, nom, email, message, detail };
}

async function sendWithResend(key, payload, idempotencyKey) {
    const res = await fetch(RESEND_URL, {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${key}`,
            'Content-Type': 'application/json',
            'Idempotency-Key': idempotencyKey,
        },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) {
        const detail = await res.text().catch(() => '');
        throw new Error(`Resend ${res.status} ${detail.slice(0, 300)}`);
    }
}

function respond({ wantsJson, ok, status, code, pour }) {
    if (wantsJson) return Response.json(ok ? { ok: true } : { ok: false, error: code }, { status });
    const params = new URLSearchParams();
    if (pour) params.set('pour', pour);
    params.set(ok ? 'envoye' : 'erreur', '1');
    // 303 : le navigateur recharge /contact en GET, sans renvoyer le formulaire.
    return new Response(null, { status: 303, headers: { Location: `/contact?${params}` } });
}

export async function POST(request) {
    const { fields, wantsJson } = await readFields(request);
    const pour = typeof fields.pour === 'string' ? fields.pour : '';

    // Piège à robots : on fait comme si tout allait bien, sans rien envoyer.
    if (fields._honey) return respond({ wantsJson, ok: true, status: 200, pour });

    const ip = (request.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'local';
    if (tooMany(ip)) return respond({ wantsJson, ok: false, status: 429, code: 'rate_limited', pour });

    const [profile, site] = await Promise.all([getProfile(), getSiteSettings()]);
    const data = validate(fields, profile.contact);
    if (data.error) return respond({ wantsJson, ok: false, status: 400, code: data.error, pour });

    const key = process.env.RESEND_API_KEY;
    if (!key) {
        console.error('[contact] RESEND_API_KEY manquante : aucun email envoyé.');
        return respond({ wantsJson, ok: false, status: 503, code: 'unavailable', pour });
    }

    const sentAt = new Intl.DateTimeFormat('fr-FR', {
        dateStyle: 'long', timeStyle: 'short', timeZone: 'Europe/Paris',
    }).format(new Date());

    // Même contenu envoyé deux fois (double clic, nouvel essai) = un seul email, pendant 24 h.
    const fingerprint = createHash('sha256')
        .update([data.entry.id, data.email, data.message].join('\u0000'))
        .digest('hex');

    const owner = ownerEmail({ ...data, sentAt, siteUrl: site.url });
    try {
        await sendWithResend(key, {
            from: FROM_OWNER,
            to: [profile.email],
            reply_to: data.email,
            subject: owner.subject,
            html: owner.html,
            text: owner.text,
        }, `contact-owner-${fingerprint}`);
    } catch (error) {
        console.error('[contact] Échec de l\'envoi à Ramy :', error.message);
        return respond({ wantsJson, ok: false, status: 502, code: 'send_failed', pour });
    }

    // L'accusé de réception est un plus : son échec ne fait pas échouer la demande.
    const visitor = visitorEmail({ profile, siteUrl: site.url });
    try {
        await sendWithResend(key, {
            from: FROM_VISITOR,
            to: [data.email],
            reply_to: profile.email,
            subject: visitor.subject,
            html: visitor.html,
            text: visitor.text,
        }, `contact-visitor-${fingerprint}`);
    } catch (error) {
        console.error('[contact] Échec de l\'accusé de réception :', error.message);
    }

    return respond({ wantsJson, ok: true, status: 200, pour });
}
