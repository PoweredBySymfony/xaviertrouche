// Pages de l'admin : HTML rendu côté serveur, sans JavaScript (CSP stricte), formulaires simples
// utilisables tels quels par Xavier comme par un agent qui pilote un navigateur.

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, char => ESCAPES[char]);

class Raw { constructor(value) { this.value = value; } toString() { return this.value; } }
export const raw = value => new Raw(String(value));
const render = value => value instanceof Raw ? value.value : Array.isArray(value) ? value.map(render).join('') : value === null || value === undefined || value === false ? '' : escapeHtml(value);
/** Gabarit à échappement automatique : seules les valeurs passées par raw() sont insérées telles quelles. */
export const html = (strings, ...values) => raw(strings.reduce((out, part, index) => out + part + (index < values.length ? render(values[index]) : ''), ''));

const STATUS = { brouillon: 'Brouillon', publie: 'Publié', modifie: 'Publié · modifications non publiées' };

export const MESSAGES = {
  cree: 'Brouillon créé.',
  enregistre: 'Brouillon enregistré.',
  publie: "Article publié : le site est à jour.",
  depublie: 'Article retiré du site : il est redevenu un brouillon.',
  supprime: 'Article supprimé.',
  retour: 'Version précédente du site remise en ligne.',
  'email-active': 'Code de secours par e-mail activé.',
  'email-desactive': 'Code de secours par e-mail désactivé.',
  'email-envoye': "Code envoyé à l'adresse autorisée. Valable 10 minutes.",
  deconnecte: 'Vous êtes déconnecté.',
  'refus': 'Connexion refusée.',
  'expire': 'Session expirée : reconnectez-vous.',
  '2fa-desactivee': 'Double authentification désactivée : un nouvel enrôlement sera demandé à la prochaine connexion.',
};

function layout({ title, session, body, notice, error }) {
  const nav = session?.stage === 'full' ? html`
    <nav class="nav" aria-label="Admin">
      <a href="/admin/">Articles</a>
      <a href="/admin/posts/new">Nouvel article</a>
      <a href="/admin/securite">Sécurité</a>
      <a href="/admin/journal">Journal</a>
      <form method="post" action="/admin/logout" class="inline">${csrf(session)}<button type="submit" class="link">Déconnexion</button></form>
    </nav>` : '';
  return html`<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow, noarchive">
<meta name="referrer" content="same-origin">
<title>${title} — Admin du blog</title>
<link rel="stylesheet" href="/admin/static/admin.css">
</head>
<body>
<header class="top"><strong>Admin du blog</strong> <span class="muted">xaviertrouche.fr</span>${session?.email ? html` <span class="muted">· ${session.email}</span>` : ''}${nav}</header>
<main>
${notice ? html`<p class="notice" role="status">${notice}</p>` : ''}
${error ? html`<p class="error" role="alert">${error}</p>` : ''}
${body}
</main>
</body>
</html>`;
}

export const page = options => layout(options).toString();
const csrf = session => html`<input type="hidden" name="_csrf" value="${session.csrf}">`;
const codeField = (label = 'Code Authenticator du moment', name = 'code') => html`<label>${label} <input name="${name}" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" required></label>`;

export function loginPage({ notice, error } = {}) {
  return page({ title: 'Connexion', notice, error, body: html`
    <h1>Connexion</h1>
    <p>Accès réservé. Connexion avec le compte Google autorisé, puis code Authenticator.</p>
    <p><a class="button" href="/admin/auth/google">Se connecter avec Google</a></p>` });
}

export function refusedPage() {
  return page({ title: 'Connexion refusée', body: html`<h1>Connexion refusée</h1><p><a href="/admin/">Retour</a></p>` });
}

/** Après le retour de Google : navigation interne vers l'étape suivante (cookie SameSite=Strict envoyé). */
export function continuePage(target) {
  return html`<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="robots" content="noindex, nofollow"><meta http-equiv="refresh" content="0;url=${target}"><title>Connexion…</title></head><body><p><a href="${target}">Continuer</a></p></body></html>`.toString();
}

export function verifyPage({ session, emailBackup, notice, error }) {
  return page({ title: 'Double authentification', session, notice, error, body: html`
    <h1>Double authentification</h1>
    <form method="post" action="/admin/2fa" class="card">
      ${csrf(session)}
      <label>Code Authenticator (6 chiffres), code de récupération${emailBackup ? ' ou code reçu par e-mail' : ''}
        <input name="code" autocomplete="one-time-code" required autofocus maxlength="14"></label>
      <button type="submit">Valider</button>
    </form>
    ${emailBackup ? html`<form method="post" action="/admin/2fa/email" class="card">${csrf(session)}<p>Téléphone indisponible ? Un code de secours peut être envoyé à l'adresse autorisée.</p><button type="submit" class="secondary">Recevoir un code par e-mail</button></form>` : ''}
    <form method="post" action="/admin/logout">${csrf(session)}<button type="submit" class="link">Annuler</button></form>` });
}

export function enrollPage({ session, secret, qrSvg, error, reenroll }) {
  return page({ title: 'Activer la double authentification', session, error, body: html`
    <h1>${reenroll ? 'Nouvel enrôlement Authenticator' : 'Activer la double authentification'}</h1>
    <ol>
      <li>Ouvrir l'application Authenticator (Google Authenticator, Microsoft Authenticator, 1Password…).</li>
      <li>Scanner ce QR code, ou saisir la clé à la main.</li>
      <li>Saisir le premier code affiché pour confirmer.</li>
    </ol>
    <div class="qr">${raw(qrSvg)}</div>
    <p>Clé : <code class="secret">${secret.replace(/(.{4})/g, '$1 ').trim()}</code></p>
    ${reenroll ? html`<p class="muted">L'ancien enrôlement reste valable jusqu'à la confirmation du nouveau.</p>` : ''}
    <form method="post" action="/admin/2fa/enroll" class="card">${csrf(session)}${codeField('Premier code affiché')}<button type="submit">Confirmer</button></form>` });
}

export function recoveryCodesPage({ session, codes }) {
  return page({ title: 'Codes de récupération', session, body: html`
    <h1>Codes de récupération</h1>
    <p class="notice">Double authentification activée. Ces 10 codes ne seront plus jamais affichés : les noter maintenant et les garder en lieu sûr, hors du téléphone.</p>
    <p>Chaque code ne sert qu'une fois, à la place du code Authenticator, si le téléphone est perdu.</p>
    <ul class="codes">${codes.map(code => html`<li><code>${code}</code></li>`)}</ul>
    <p><a class="button" href="/admin/">J'ai noté mes codes : continuer</a></p>` });
}

export function dashboardPage({ session, posts, releases, problems = [], notice, error }) {
  return page({ title: 'Articles', session, notice, error, body: html`
    ${problems.length ? html`<section class="error" role="alert"><strong>Installation incomplète : une publication échouerait.</strong><ul>${problems.map(problem => html`<li>${problem}</li>`)}</ul><p>Corriger sur le serveur (voir « Droits » dans docs/admin-en-ligne.md), puis vérifier avec <code>sudo -u xt-blog node server/admin/cli.mjs check</code>.</p></section>` : ''}
    <h1>Articles</h1>
    <p><a class="button" href="/admin/posts/new">Nouvel article</a></p>
    ${posts.length ? html`<table>
      <thead><tr><th>Titre</th><th>Statut</th><th>Date</th><th>Adresse</th></tr></thead>
      <tbody>${posts.map(post => html`<tr>
        <td><a href="/admin/posts/${post.slug}">${post.current.fields.title || post.slug}</a>${post.current.error ? html` <span class="badge warn" title="${post.current.error}">à corriger</span>` : ''}</td>
        <td><span class="badge ${post.status}">${STATUS[post.status]}</span></td>
        <td>${post.current.fields.date ?? ''}</td>
        <td>${post.published ? html`<a href="/blog/${post.slug}/">/blog/${post.slug}/</a>` : html`<span class="muted">/blog/${post.slug}/</span>`}</td>
      </tr>`)}</tbody></table>` : html`<p class="muted">Aucun article. /blog/ n'existe qu'à partir du premier article publié.</p>`}
    <h2>Versions du site</h2>
    ${releases.length ? html`<ul class="releases">${releases.slice(0, 5).map(item => html`<li><code>${item.id}</code>${item.current ? ' · en ligne' : ''}</li>`)}</ul>
    ${releases.length > 1 && releases[0].current ? html`<form method="post" action="/admin/releases/rollback" class="card">${csrf(session)}<p>Remettre en ligne la version précédente (sans toucher aux articles).</p>${codeField()}<button type="submit" class="secondary">Revenir à la version précédente</button></form>` : ''}` : html`<p class="muted">Aucune version construite par l'admin pour l'instant.</p>`}` });
}

export function postForm({ session, slug, post, input, options, types, categories, coverUrl, isNew, notice, error }) {
  const fields = input ?? {};
  const related = new Set([].concat(fields.related ?? []));
  const groups = Object.entries(types).map(([type, label]) => ({ type, label, items: options.filter(option => option.type === type) })).filter(group => group.items.length);
  const action = isNew ? '/admin/posts' : `/admin/posts/${slug}`;
  const preview = post?.current;
  return page({ title: isNew ? 'Nouvel article' : fields.title || slug, session, notice, error, body: html`
    <p><a href="/admin/">← Articles</a></p>
    <h1>${isNew ? 'Nouvel article' : fields.title || slug}</h1>
    ${post ? html`<p><span class="badge ${post.status}">${STATUS[post.status]}</span>${post.published ? html` · <a href="/blog/${slug}/">voir en ligne</a>` : ''}</p>` : ''}
    <form method="post" action="${action}" enctype="multipart/form-data" class="card post-form">
      ${csrf(session)}
      ${isNew ? html`<label>Adresse <span class="muted">(mon-sujet donne /blog/mon-sujet/)</span><input name="slug" value="${slug ?? ''}" pattern="[a-z0-9]+(-[a-z0-9]+)*" maxlength="80" required></label>` : ''}
      <label>Titre <span class="muted">(90 caractères au plus)</span><input name="title" value="${fields.title ?? ''}" maxlength="90" required></label>
      <label>Résumé (meta description) <span class="muted">(140 à 160 caractères pour publier)</span><textarea name="description" rows="3" maxlength="200">${fields.description ?? ''}</textarea></label>
      <div class="row">
        <label>Date de publication <input type="date" name="date" value="${fields.date ?? ''}" required></label>
        <label>Catégorie <select name="category"><option value="">Automatique (d'après le premier contenu lié)</option>${categories.map(category => html`<option value="${category}"${fields.category === category ? raw(' selected') : ''}>${category}</option>`)}</select></label>
      </div>
      <fieldset><legend>Contenu lié (au moins un, obligatoire)</legend>
        ${groups.map(group => html`<details${group.items.some(item => related.has(item.key)) ? raw(' open') : ''}><summary>${group.label}</summary>${group.items.map(item => html`<label class="check"><input type="checkbox" name="related" value="${item.key}"${related.has(item.key) ? raw(' checked') : ''}> ${item.label} <span class="muted">${item.path}</span></label>`)}</details>`)}
      </fieldset>
      <fieldset><legend>Image de couverture <span class="muted">(optionnelle : PNG, JPEG ou WebP, 3 Mo au plus, idéalement 1200 × 630)</span></legend>
        ${fields.cover ? html`<p><img src="${coverUrl}" alt="Couverture actuelle" class="cover"></p><input type="hidden" name="cover" value="${fields.cover}"><label class="check"><input type="checkbox" name="remove_cover" value="1"> Retirer l'image</label>` : ''}
        <input type="file" name="cover_file" accept="image/png,image/jpeg,image/webp">
      </fieldset>
      <label>Contenu (Markdown : sections en ##, pas de H1 ni de HTML) <textarea name="body" rows="22" class="mono">${fields.body ?? ''}</textarea></label>
      <button type="submit">${isNew ? 'Créer le brouillon' : 'Enregistrer le brouillon'}</button>
    </form>
    ${post ? html`
      ${preview?.error ? html`<p class="error">À corriger : ${preview.error}</p>` : ''}
      <section class="actions">
        ${post.draft ? html`<form method="post" action="/admin/posts/${slug}/publish" class="card">${csrf(session)}<h2>Publier</h2><p>Vérifie la liaison, les repères de brouillon et les métadonnées, reconstruit et teste le site, puis le met en ligne.</p>${codeField()}<button type="submit">Valider et publier</button></form>` : ''}
        ${post.published ? html`<form method="post" action="/admin/posts/${slug}/unpublish" class="card">${csrf(session)}<h2>Dépublier</h2><p>Retire l'article du site ; il redevient un brouillon.</p>${codeField()}<button type="submit" class="secondary">Dépublier</button></form>` : ''}
        <p><a href="/admin/posts/${slug}/delete" class="danger-link">Supprimer l'article…</a></p>
      </section>
      ${preview?.post ? html`<h2>Aperçu ${post.draft ? 'du brouillon' : 'de la version publiée'}</h2><article class="preview"><h1>${preview.post.title}</h1>${raw(preview.post.html)}</article>` : ''}` : ''}` });
}

export function deletePage({ session, slug, post, error }) {
  return page({ title: 'Supprimer', session, error, body: html`
    <p><a href="/admin/posts/${slug}">← Retour à l'article</a></p>
    <h1>Supprimer « ${post.current.fields.title || slug} »</h1>
    <p>${post.published ? "L'article est en ligne : il sera retiré du site, puis supprimé définitivement avec son brouillon." : 'Le brouillon sera supprimé définitivement.'} Les sauvegardes nocturnes en gardent une copie 30 jours.</p>
    <form method="post" action="/admin/posts/${slug}/delete" class="card">${csrf(session)}
      <label>Pour confirmer, saisir l'adresse de l'article : <code>${slug}</code><input name="confirm" required autocomplete="off"></label>
      ${codeField()}
      <button type="submit" class="danger">Supprimer définitivement</button>
    </form>` });
}

export function securityPage({ session, account, mailerConfigured, notice, error }) {
  return page({ title: 'Sécurité', session, notice, error, body: html`
    <h1>Sécurité</h1>
    <section class="card">
      <h2>Double authentification (Authenticator)</h2>
      <p>Activée${account.totp?.enrolledAt ? html` le ${account.totp.enrolledAt.slice(0, 10)}` : ''}. Codes de récupération restants : <strong>${account.recovery.length}</strong> sur 10.</p>
      <form method="post" action="/admin/2fa/reenroll" class="inline-form">${csrf(session)}<p>Nouveau téléphone : enrôler une nouvelle application et obtenir de nouveaux codes de récupération.</p>
        <label>Code Authenticator actuel ou code de récupération <input name="code" autocomplete="one-time-code" required maxlength="14"></label>
        <button type="submit" class="secondary">Réenrôler</button></form>
      <form method="post" action="/admin/2fa/disable" class="inline-form">${csrf(session)}<p>Désactiver : toutes les sessions sont fermées et un nouvel enrôlement est obligatoire à la prochaine connexion.</p>
        <label>Code Authenticator actuel ou code de récupération <input name="code" autocomplete="one-time-code" required maxlength="14"></label>
        <button type="submit" class="danger">Désactiver la double authentification</button></form>
    </section>
    <section class="card">
      <h2>Code de secours par e-mail</h2>
      <p>${account.emailBackup.enabled ? 'Activé' : 'Désactivé'} : ${account.emailBackup.enabled ? "à la connexion, un code à 8 chiffres peut être envoyé à l'adresse autorisée à la place du code Authenticator." : "aucun code n'est jamais envoyé par e-mail."}</p>
      ${mailerConfigured ? html`<form method="post" action="/admin/settings/email-backup">${csrf(session)}<input type="hidden" name="enabled" value="${account.emailBackup.enabled ? '0' : '1'}">${codeField()}<button type="submit" class="secondary">${account.emailBackup.enabled ? 'Désactiver' : 'Activer'} le code par e-mail</button></form>`
        : html`<p class="muted">Envoi d'e-mails non configuré sur le serveur (RESEND_API_KEY) : activation impossible.</p>`}
    </section>` });
}

export function journalPage({ session, entries }) {
  return page({ title: 'Journal', session, body: html`
    <h1>Journal</h1>
    <p class="muted">200 derniers évènements : connexions, refus, codes, publications, mises en ligne.</p>
    <table><thead><tr><th>Date (UTC)</th><th>Évènement</th><th>Détail</th></tr></thead>
    <tbody>${entries.map(({ ts, event, ...detail }) => html`<tr><td>${(ts ?? '').replace('T', ' ').slice(0, 19)}</td><td>${event}</td><td class="mono small">${Object.entries(detail).map(([key, value]) => `${key}=${typeof value === 'string' ? value : JSON.stringify(value)}`).join(' · ')}</td></tr>`)}</tbody></table>` });
}

export const CSS = `
:root{--navy:#14213d;--accent:#e07a1f;--border:#d8dde6;--muted:#667085;--ok:#1d7a46;--err:#b42318;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#1d2433;background:#f6f7f9}
body{margin:0}main{max-width:980px;margin:0 auto;padding:24px 20px 80px}
.top{background:var(--navy);color:#fff;padding:12px 20px;display:flex;flex-wrap:wrap;gap:8px;align-items:center}.top .muted{color:#c9d1e0}
.nav{margin-left:auto;display:flex;gap:16px;align-items:center}.nav a,.nav .link{color:#fff}
a{color:#1f4fbf}h1{font-size:1.6rem}h2{font-size:1.2rem;margin-top:1.6em}
.card{background:#fff;border:1px solid var(--border);border-radius:12px;padding:16px 18px;margin:16px 0}
label{display:block;margin:12px 0;font-weight:600}input,textarea,select{display:block;width:100%;box-sizing:border-box;margin-top:6px;padding:9px 10px;border:1px solid var(--border);border-radius:8px;font:inherit;font-weight:400;background:#fff}
input[type=checkbox]{display:inline;width:auto;margin:0 6px 0 0}label.check{font-weight:400;margin:6px 0}
.row{display:grid;grid-template-columns:1fr 1fr;gap:16px}fieldset{border:1px solid var(--border);border-radius:8px;margin:12px 0;padding:8px 14px}legend{font-weight:600}
details{margin:6px 0}summary{cursor:pointer;font-weight:600}
button,.button{display:inline-block;background:var(--navy);color:#fff;border:0;border-radius:999px;padding:10px 18px;font:inherit;font-weight:600;cursor:pointer;text-decoration:none;min-height:44px}
button.secondary{background:#fff;color:var(--navy);border:1px solid var(--navy)}button.danger{background:var(--err)}button.link{background:none;border:0;padding:0;min-height:0;text-decoration:underline;font-weight:400}
.danger-link{color:var(--err)}form.inline{display:inline}.inline-form{border-top:1px solid var(--border);padding-top:8px;margin-top:12px}
.notice{background:#e8f5ee;border:1px solid #b7e0c7;color:var(--ok);padding:10px 14px;border-radius:8px}.error{background:#fdeceb;border:1px solid #f5c2bd;color:var(--err);padding:10px 14px;border-radius:8px;white-space:pre-wrap}
.muted{color:var(--muted);font-weight:400}table{width:100%;border-collapse:collapse;background:#fff}th,td{text-align:left;padding:8px;border-bottom:1px solid var(--border);vertical-align:top}
.badge{display:inline-block;padding:2px 8px;border-radius:999px;font-size:.8rem;background:#eef1f6}.badge.publie{background:#e8f5ee;color:var(--ok)}.badge.modifie{background:#fff4e5;color:#8a4b08}.badge.warn{background:#fdeceb;color:var(--err)}
.mono{font-family:ui-monospace,Menlo,Consolas,monospace}.small{font-size:.8rem}.qr{width:220px;background:#fff;padding:8px;border:1px solid var(--border)}.qr svg{width:100%;height:auto}
.secret{font-size:1.1rem;letter-spacing:.05em}.codes{columns:2;font-size:1.1rem}.cover{max-width:360px;height:auto;border-radius:8px}
.preview{background:#fff;border:1px solid var(--border);border-radius:12px;padding:8px 24px}
@media (max-width:640px){.row{grid-template-columns:1fr}.codes{columns:1}}
`;
