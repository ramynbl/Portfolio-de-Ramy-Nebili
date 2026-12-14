/**
 * lib/emails.js : les deux emails du formulaire de contact.
 *
 * - `ownerEmail` : la demande, envoyée à Ramy. « Répondre » écrit au visiteur.
 * - `visitorEmail` : l'accusé de réception envoyé au visiteur.
 *
 * Style « bandeau de couleur » : aplat de marque en haut, contenu sur fond
 * blanc. Un email ne lit pas les variables CSS : les couleurs sont ici, en hex,
 * à un seul endroit. Changer la couleur de marque du site = changer BRAND.
 *
 * L'accusé de réception ne reprend jamais le texte saisi (ni le nom) : sinon
 * n'importe qui pourrait faire envoyer son propre texte à une adresse tierce
 * depuis ramynebili.fr.
 */

const BRAND = '#e9b44c';
const INK = '#0b0b0c';
const MUTED = '#6b6b70';
const LINE = '#e6e6e8';
const PAGE = '#f2f2f3';
// Logo en PNG (Gmail n'affiche pas le SVG), servi par le site en ligne.
const LOGO = 'https://www.ramynebili.fr/image/logo-r-email.png';
const FONT = "'DM Sans', 'Helvetica Neue', Helvetica, Arial, sans-serif";
const TITLE_FONT = "'Lexend', 'Helvetica Neue', Helvetica, Arial, sans-serif";

/** Échappe tout texte saisi avant de l'insérer dans le HTML. */
export function escapeHtml(value) {
    return String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

const multiline = (value) => escapeHtml(value).replace(/\r?\n/g, '<br>');

/** Squelette commun : fond gris, carte blanche, bandeau de marque. */
function layout({ preheader, band, body, footer }) {
    return `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light only">
<title>${escapeHtml(preheader)}</title>
</head>
<body style="margin:0;padding:0;background:${PAGE};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${PAGE};">
<tr><td align="center" style="padding:32px 16px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border-radius:14px;overflow:hidden;">
<tr><td style="background:${BRAND};padding:28px 32px;font-family:${FONT};color:${INK};">
<img src="${LOGO}" width="36" height="36" alt="R." style="display:block;border:0;width:36px;height:36px;">
${band}
</td></tr>
<tr><td style="padding:32px;font-family:${FONT};font-size:16px;line-height:1.6;color:${INK};">
${body}
</td></tr>
</table>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;">
<tr><td style="padding:20px 32px;font-family:${FONT};font-size:12px;line-height:1.5;color:${MUTED};">
${footer}
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;
}

function button(href, label) {
    return `<a href="${escapeHtml(href)}" style="display:inline-block;background:${INK};color:#ffffff;text-decoration:none;font-family:${FONT};font-weight:600;font-size:15px;padding:12px 20px;border-radius:999px;">${escapeHtml(label)}</a>`;
}

function row(label, valueHtml) {
    return `<tr>
<td style="padding:10px 0;border-bottom:1px solid ${LINE};font-size:13px;color:${MUTED};width:130px;vertical-align:top;">${escapeHtml(label)}</td>
<td style="padding:10px 0;border-bottom:1px solid ${LINE};font-size:15px;color:${INK};vertical-align:top;">${valueHtml}</td>
</tr>`;
}

/**
 * Email pour Ramy.
 * @param {object} d { entry, nom, email, message, detail: { label, value }, sentAt }
 */
export function ownerEmail({ entry, nom, email, message, detail, sentAt, siteUrl }) {
    const subject = `Portfolio : ${entry.subject}, ${nom}`;
    const replyHref = `mailto:${email}?subject=${encodeURIComponent(`Re: ${entry.subject}`)}`;

    const band = `<div style="margin-top:20px;font-size:13px;font-weight:600;text-transform:uppercase;letter-spacing:0.08em;">${escapeHtml(entry.label)}</div>
<div style="margin-top:6px;font-family:${TITLE_FONT};font-size:26px;line-height:1.2;font-weight:700;">${escapeHtml(nom)}</div>`;

    const body = `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-family:${FONT};">
${row('Nom', escapeHtml(nom))}
${detail ? row(detail.label, escapeHtml(detail.value)) : ''}
${row('Email', `<a href="mailto:${escapeHtml(email)}" style="color:${INK};">${escapeHtml(email)}</a>`)}
</table>
<div style="margin-top:28px;font-size:13px;color:${MUTED};">Message</div>
<div style="margin-top:8px;padding:18px 20px;background:${PAGE};border-left:4px solid ${BRAND};border-radius:6px;font-size:16px;line-height:1.6;">${multiline(message)}</div>
<div style="margin-top:28px;">${button(replyHref, `Répondre à ${nom}`)}</div>`;

    const footer = `Envoyé depuis le formulaire de ${escapeHtml(siteUrl.replace(/^https?:\/\//, ''))}/contact, le ${escapeHtml(sentAt)}.`;

    const text = [
        `${entry.label} : ${nom}`,
        '',
        `Nom : ${nom}`,
        detail ? `${detail.label} : ${detail.value}` : null,
        `Email : ${email}`,
        '',
        'Message :',
        message,
        '',
        `Envoyé depuis ${siteUrl}/contact, le ${sentAt}.`,
    ].filter((l) => l !== null).join('\n');

    return {
        subject,
        html: layout({ preheader: `${entry.label} : ${nom}`, band, body, footer }),
        text,
    };
}

/**
 * Accusé de réception pour le visiteur. Texte fixe : rien de ce qu'il a saisi.
 * @param {object} d { profile, siteUrl }
 */
export function visitorEmail({ profile, siteUrl }) {
    const subject = 'Votre message est bien arrivé';
    const projectsUrl = `${siteUrl}/projects`;
    const { linkedin } = profile.socials;

    const band = `<div style="margin-top:20px;font-family:${TITLE_FONT};font-size:26px;line-height:1.2;font-weight:700;">Bien reçu.</div>`;

    const body = `<p style="margin:0 0 16px;">Bonjour,</p>
<p style="margin:0 0 16px;">Votre message est bien arrivé. Je le lis moi-même et je vous réponds à cette adresse.</p>
<p style="margin:0 0 24px;">En attendant, vous pouvez parcourir mes projets ou me retrouver sur LinkedIn.</p>
<div>${button(projectsUrl, 'Voir les projets')}
<a href="${escapeHtml(linkedin)}" style="display:inline-block;margin-left:8px;color:${INK};font-family:${FONT};font-weight:600;font-size:15px;padding:12px 4px;">LinkedIn</a></div>
<p style="margin:32px 0 0;padding-top:20px;border-top:1px solid ${LINE};">
<strong>${escapeHtml(profile.fullName)}</strong><br>
<span style="color:${MUTED};">${escapeHtml(profile.contact.availability)}</span>
</p>`;

    const footer = `Vous recevez cet email parce que quelqu'un a écrit via le formulaire de ${escapeHtml(siteUrl.replace(/^https?:\/\//, ''))} avec cette adresse. Si ce n'est pas vous, ignorez-le simplement.`;

    const text = [
        'Bonjour,',
        '',
        'Votre message est bien arrivé. Je le lis moi-même et je vous réponds à cette adresse.',
        '',
        'En attendant, vous pouvez parcourir mes projets ou me retrouver sur LinkedIn :',
        `Projets : ${projectsUrl}`,
        `LinkedIn : ${linkedin}`,
        '',
        profile.fullName,
        profile.contact.availability,
        '',
        `Vous recevez cet email parce que quelqu'un a écrit via le formulaire de ${siteUrl} avec cette adresse. Si ce n'est pas vous, ignorez-le simplement.`,
    ].join('\n');

    return {
        subject,
        html: layout({ preheader: 'Votre message est bien arrivé.', band, body, footer }),
        text,
    };
}
