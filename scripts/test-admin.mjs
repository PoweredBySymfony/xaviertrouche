// Tests de bout en bout de l'admin en ligne (npm run test:admin) : faux Google (clés, jeton
// d'identité signé), faux Resend, horloge contrôlée pour les codes Authenticator, et vraies
// mises en ligne (build + tests + bascule) dans un dossier temporaire. Rien n'est envoyé dehors.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { access, mkdtemp, readdir, readFile, readlink, rm, writeFile, mkdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { exportJWK, generateKeyPair, SignJWT } from 'jose';
import { loadConfig } from '../server/admin/config.mjs';
import { createContext, loadFormat } from '../server/admin/context.mjs';
import { backup, restore } from '../server/admin/cli.mjs';
import { base32Encode, decrypt, encrypt, totpAt, totpCounter, verifyTotp, hashCode, checkCode, TOTP_STEP } from '../server/admin/security.mjs';
import { createSessions, SESSION_IDLE_MS } from '../server/admin/sessions.mjs';
import { createStateStore } from '../server/admin/storage.mjs';
import { checkInstallation } from '../server/admin/preflight.mjs';
import { symlink, unlink, lstat, chmod, stat } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { makePublicTree, publicReadProblems } from '../server/admin/permissions.mjs';
import { createPublisher } from '../server/admin/publisher.mjs';
import { resetTwoFactor } from '../server/admin/cli.mjs';
import { submitIndexNow, INDEXNOW_KEY } from './indexnow.mjs';

// ---------- Primitives ----------
// RFC 6238, annexe B (SHA-1) : T=59 s -> 94287082, soit 287082 sur 6 chiffres.
const rfcSecret = base32Encode(Buffer.from('12345678901234567890'));
assert.equal(totpAt(rfcSecret, Math.floor(59 / 30)), '287082');
assert.equal(totpAt(rfcSecret, Math.floor(1111111109 / 30)), '081804');
assert.equal(verifyTotp(rfcSecret, '287082', { now: 59_000 }), 1);
assert.equal(verifyTotp(rfcSecret, '287082', { now: 59_000, lastCounter: 1 }), null, 'Rejeu refusé');
assert.equal(verifyTotp(rfcSecret, '287082', { now: 59_000 + 3 * TOTP_STEP * 1000 }), null, 'Code expiré refusé');
const key = Buffer.alloc(32, 7);
assert.equal(decrypt(key, encrypt(key, 'secret')), 'secret');
assert.throws(() => decrypt(Buffer.alloc(32, 8), encrypt(key, 'secret')), 'Mauvaise clé refusée');
assert.ok(checkCode('abcd-efgh-jk', hashCode('ABCD-EFGH-JK')) && !checkCode('ABCD-EFGH-JX', hashCode('ABCD-EFGH-JK')));
{
  let t = 0;
  const sessions = createSessions({ now: () => t });
  const { token } = sessions.create({ email: 'a', stage: 'full' });
  t += SESSION_IDLE_MS + 1;
  assert.equal(sessions.get(token), null, 'Session expirée après inactivité');
}
{
  // Bug du 21 décembre : une session de travail normale tient plusieurs heures sans activité.
  let t = 0;
  const sessions = createSessions({ now: () => t });
  const { token } = sessions.create({ email: 'a', stage: 'full' });
  t += 3 * 60 * 60 * 1000;
  assert.ok(sessions.get(token), "Session encore valide après 3 h d'inactivité");
}
{
  // Sessions persistées : un redémarrage du service ne déconnecte plus ; jamais le jeton en clair.
  const dir = await mkdtemp(path.join(tmpdir(), 'sessions-'));
  const file = path.join(dir, 'sessions.json');
  const first = createSessions({ file, allowedEmails: ['a@x.fr'] });
  const { token } = first.create({ email: 'a@x.fr', stage: 'full' });
  first.create({ email: 'a@x.fr', stage: 'mfa' });
  await first.flush();
  const saved = await readFile(file, 'utf8');
  assert.ok(!saved.includes(token), 'Jeton jamais écrit sur disque');
  assert.equal(JSON.parse(saved).sessions.length, 1, 'Étapes intermédiaires non persistées');
  assert.ok(createSessions({ file, allowedEmails: ['a@x.fr'] }).get(token), 'Session retrouvée après redémarrage');
  assert.equal(createSessions({ file, allowedEmails: ['b@x.fr'] }).get(token), null, 'Adresse retirée : session supprimée au redémarrage');
  // État de l'admin : une écriture impossible donne une erreur explicite, sans rien changer en mémoire.
  await mkdir(path.join(dir, 'donnees'));
  const broken = await createStateStore(path.join(dir, 'donnees', 'state.json'));
  await rm(path.join(dir, 'donnees'), { recursive: true });
  await writeFile(path.join(dir, 'donnees'), ''); // le dossier de données devient inutilisable après le démarrage
  await assert.rejects(broken.update('a@x.fr', account => { account.sub = 'x'; }), /Impossible d'enregistrer l'état de l'admin.*\((?:ENOTDIR|EEXIST)/);
  assert.equal(broken.account('a@x.fr').sub, null, 'Échec d\'écriture : rien ne change en mémoire');
  await assert.rejects(broken.update('a@x.fr', account => { account.sub = 'y'; }), /ENOTDIR|EEXIST/, 'Une erreur ne bloque pas la file : nouvel essai réel');
  await rm(dir, { recursive: true, force: true });
}

{
  // État : vérification et consommation d'un code sérialisées (remarque Codex, PR n°2).
  const dir = await mkdtemp(path.join(tmpdir(), 'state-'));
  const store = await createStateStore(path.join(dir, 'state.json'));
  await store.update('a', account => { account.totp = { lastCounter: 0 }; });
  const take = () => store.consume('a', account => account.totp.lastCounter < 5 ? (account.totp.lastCounter = 5, 'ok') : null);
  assert.deepEqual(await Promise.all([take(), take()]), ['ok', null], 'Même code présenté deux fois en même temps : accepté une seule fois');
  assert.equal(store.account('a').totp.lastCounter, 5);
  await rm(dir, { recursive: true, force: true });
}
{
  // IndexNow : rien n'est envoyé tant que le site n'est pas vérifié en ligne ; nouvel essai sinon.
  const dir = await mkdtemp(path.join(tmpdir(), 'indexnow-'));
  await writeFile(path.join(dir, 'sitemap.xml'), '<urlset><url><loc>https://xaviertrouche.fr/</loc></url><url><loc>https://xaviertrouche.fr/blog/a/</loc></url></urlset>');
  const fakeFetch = (online) => {
    const calls = [];
    const impl = async (url, init = {}) => {
      calls.push(`${init.method ?? 'GET'} ${url}`);
      if (url.includes('api.indexnow.org')) return new Response('', { status: 202 });
      if (!online()) return new Response('Not Found', { status: 404 });
      return new Response(url.endsWith('.txt') ? INDEXNOW_KEY : '<html></html>', { status: 200 });
    };
    return { impl, calls };
  };
  let checks = 0;
  const flaky = fakeFetch(() => ++checks > 2); // 404 au premier essai (droits en cours de correction), puis en ligne
  let result = await submitIndexNow({ outDir: dir, fetchImpl: flaky.impl, attempts: 3, delayMs: 1 });
  assert.equal(result.ok, true, JSON.stringify(result));
  assert.equal(result.urls, 2);
  assert.equal(flaky.calls.filter(call => call.startsWith('POST')).length, 1, 'Envoi après vérification publique');
  const offline = fakeFetch(() => false);
  result = await submitIndexNow({ outDir: dir, fetchImpl: offline.impl, attempts: 2, delayMs: 1 });
  assert.equal(result.ok, false);
  assert.match(result.error, /site non vérifié en ligne.*accueil .* HTTP 404/);
  assert.ok(!offline.calls.some(call => call.startsWith('POST')), 'Site en 404 : rien envoyé');
  await rm(dir, { recursive: true, force: true });
}

// ---------- Environnement ----------
// Même masque que le service systemd (UMask=0027) : sans correction, une version sort en 750/640,
// illisible pour nginx (incident du 21 décembre 2026).
const previousUmask = process.umask(0o027);
const root = await mkdtemp(path.join(tmpdir(), 'admin-e2e-'));
await chmod(root, 0o755); // comme /var/www/xaviertrouche : traversable par nginx
const servers = [];
const listen = handler => new Promise(resolve => { const server = createServer(handler); servers.push(server); server.listen(0, '127.0.0.1', () => resolve(`http://127.0.0.1:${server.address().port}`)); });
const readJson = async request => { const chunks = []; for await (const chunk of request) chunks.push(chunk); return Buffer.concat(chunks).toString('utf8'); };

try {
  // Faux Google : clés publiques et échange code -> jeton d'identité signé.
  const { privateKey, publicKey } = await generateKeyPair('RS256');
  const otherKeys = await generateKeyPair('RS256');
  const jwk = { ...(await exportJWK(publicKey)), kid: 'test', alg: 'RS256', use: 'sig' };
  const codes = new Map();
  const google = await listen(async (request, response) => {
    if (request.url === '/certs') return response.end(JSON.stringify({ keys: [jwk] }));
    if (request.url === '/token' && request.method === 'POST') {
      const params = new URLSearchParams(await readJson(request));
      const claims = codes.get(params.get('code'));
      codes.delete(params.get('code'));
      if (!claims || !params.get('code_verifier') || params.get('client_secret') !== 'secret-test') { response.statusCode = 400; return response.end('{}'); }
      const { signWith = privateKey, expiresIn = '5m', ...payload } = claims;
      const idToken = await new SignJWT(payload).setProtectedHeader({ alg: 'RS256', kid: 'test' }).setIssuedAt().setExpirationTime(expiresIn).sign(signWith);
      response.setHeader('Content-Type', 'application/json');
      return response.end(JSON.stringify({ id_token: idToken }));
    }
    response.statusCode = 404; response.end();
  });
  // Faux Resend : mémorise les e-mails.
  const mails = [];
  const resend = await listen(async (request, response) => {
    mails.push({ authorization: request.headers.authorization, ...JSON.parse(await readJson(request)) });
    response.setHeader('Content-Type', 'application/json');
    response.end('{"id":"test"}');
  });

  let handler;
  const admin = await listen((request, response) => handler(request, response));
  const config = loadConfig({
    ADMIN_PUBLIC_ORIGIN: admin, ADMIN_COOKIE_SECURE: '0', ADMIN_TRUST_PROXY: '0',
    ADMIN_ALLOWED_EMAILS: 'Xavier@Example.org', ADMIN_SITE_DIR: process.cwd(), ADMIN_DATA_DIR: path.join(root, 'data'),
    ADMIN_RELEASES_DIR: path.join(root, 'releases'), ADMIN_CURRENT_LINK: path.join(root, 'current'),
    GOOGLE_CLIENT_ID: 'client-test', GOOGLE_CLIENT_SECRET: 'secret-test', GOOGLE_AUTH_URL: `${google}/auth`, GOOGLE_TOKEN_URL: `${google}/token`,
    GOOGLE_JWKS_URL: `${google}/certs`, GOOGLE_ISSUERS: 'https://accounts.google.com',
    ADMIN_ENCRYPTION_KEY: Buffer.alloc(32, 3).toString('base64'),
    RESEND_API_KEY: 're_test', RESEND_API_URL: `${resend}/emails`,
  });
  let now = Date.now();
  const clock = () => now;
  const tick = () => { now += TOTP_STEP * 1000; };
  const format = await loadFormat(process.cwd());
  let context = await createContext(config, { format, clock });
  handler = context.handler;

  // Client HTTP avec cookies, sans suivi automatique des redirections.
  const client = () => {
    const jar = new Map();
    const request = async (pathname, { method = 'GET', form, multipart, headers = {} } = {}) => {
      // Comme un navigateur : en-tête Origin sur les envois de formulaires (sauf si le test le remplace).
      const init = { method, redirect: 'manual', headers: { ...(method === 'POST' ? { origin: admin } : {}), ...headers, cookie: [...jar].map(([name, value]) => `${name}=${value}`).join('; ') } };
      if (form) { init.body = new URLSearchParams(form); init.headers['content-type'] = 'application/x-www-form-urlencoded'; }
      if (multipart) init.body = multipart;
      const response = await fetch(pathname.startsWith('http') ? pathname : admin + pathname, init);
      for (const line of response.headers.getSetCookie()) {
        const [pair, ...attributes] = line.split(';');
        const [name, value] = pair.split('=');
        if (attributes.some(item => item.trim() === 'Max-Age=0')) jar.delete(name); else jar.set(name, value);
      }
      const text = await response.text();
      return { status: response.status, headers: response.headers, text, location: response.headers.get('location') };
    };
    return { request, jar };
  };
  const csrfOf = text => text.match(/name="_csrf" value="([^"]+)"/)?.[1];
  const baseClaims = { iss: 'https://accounts.google.com', aud: 'client-test', sub: 'google-sub-1', email: 'xavier@example.org', email_verified: true };

  /** Connexion Google simulée ; `claims` modifie le jeton renvoyé. */
  async function googleLogin(browser, claims = {}, { tamperState = false } = {}) {
    const start = await browser.request('/admin/auth/google');
    assert.equal(start.status, 302);
    const target = new URL(start.location);
    assert.equal(target.origin + target.pathname, `${google}/auth`);
    assert.equal(target.searchParams.get('code_challenge_method'), 'S256');
    assert.equal(target.searchParams.get('redirect_uri'), `${admin}/admin/auth/google/callback`);
    const code = `code-${Math.random()}`;
    codes.set(code, { ...baseClaims, nonce: target.searchParams.get('nonce'), ...claims });
    const state = tamperState ? 'autre' : target.searchParams.get('state');
    return browser.request(`/admin/auth/google/callback?code=${code}&state=${state}`);
  }
  const auditEvents = async () => (await context.audit.tail(1000)).map(entry => entry.event);

  // ---------- Connexion refusée ----------
  for (const [label, claims, options] of [
    ['adresse non autorisée', { email: 'intrus@gmail.com', sub: 'intrus' }],
    ['e-mail non vérifié', { email_verified: false }],
    ['audience d\'un autre site', { aud: 'autre-client' }],
    ['émetteur inconnu', { iss: 'https://evil.example' }],
    ['jeton expiré', { expiresIn: '-10m' }],
    ['signature inconnue', { signWith: otherKeys.privateKey }],
    ['nonce rejoué', { nonce: 'autre' }],
    ['state falsifié', {}, { tamperState: true }],
  ]) {
    const browser = client();
    const response = await googleLogin(browser, claims, options);
    assert.equal(response.status, 403, `Refus attendu : ${label}`);
    assert.ok(!browser.jar.has('xt_admin'), `Aucune session : ${label}`);
    assert.doesNotMatch(response.text, /intrus|xavier@example/, 'Aucune information divulguée');
    assert.equal((await browser.request('/admin/')).text.includes('Se connecter avec Google'), true);
  }
  assert.ok((await auditEvents()).filter(event => event === 'connexion_refusee').length >= 8, 'Refus journalisés');

  // ---------- Premier accès : enrôlement Authenticator ----------
  const xavier = client();
  let response = await googleLogin(xavier);
  assert.match(response.headers.getSetCookie().join('\n'), /xt_admin=[^;]+; Path=\/; HttpOnly; SameSite=Lax/, 'Cookie de session SameSite=Lax (ouverture depuis un lien externe)');
  assert.equal(response.status, 200);
  assert.match(response.text, /http-equiv="refresh" content="0;url=\/admin\/2fa"/);
  assert.equal(response.headers.get('x-robots-tag'), 'noindex, nofollow, noarchive');
  assert.match(response.headers.get('content-security-policy'), /default-src 'none'.*frame-ancestors 'none'/);
  assert.equal((await xavier.request('/admin/')).location, '/admin/2fa', 'Pas d\'accès sans 2FA');
  assert.equal((await xavier.request('/admin/2fa')).location, '/admin/2fa/enroll', 'Enrôlement obligatoire');
  response = await xavier.request('/admin/2fa/enroll');
  assert.match(response.text, /<svg/, 'QR code affiché');
  const secret = response.text.match(/<code class="secret">([A-Z2-7 ]+)<\/code>/)[1].replace(/ /g, '');
  let csrf = csrfOf(response.text);
  response = await xavier.request('/admin/2fa/enroll', { method: 'POST', form: { _csrf: csrf, code: '000000' === totpAt(secret, totpCounter(now)) ? '111111' : '000000' } });
  assert.equal(response.status, 401, 'Premier code faux refusé');
  response = await xavier.request('/admin/2fa/enroll', { method: 'POST', form: { _csrf: csrf, code: totpAt(secret, totpCounter(now)) } });
  assert.equal(response.status, 200);
  const recoveryCodes = [...response.text.matchAll(/<li><code>([A-Z0-9-]{12})<\/code><\/li>/g)].map(match => match[1]);
  assert.equal(recoveryCodes.length, 10, '10 codes de récupération affichés une fois');
  const stateFile = await readFile(config.stateFile, 'utf8');
  assert.ok(!stateFile.includes(secret) && !recoveryCodes.some(code => stateFile.includes(code)), 'Secret chiffré et codes hachés sur disque');
  assert.equal(((await import('node:fs')).statSync(config.stateFile).mode & 0o777), 0o600, 'state.json en 600');
  response = await xavier.request('/admin/');
  assert.equal(response.status, 200);
  assert.match(response.text, /Aucun article/);
  csrf = csrfOf(response.text);
  const code = () => { tick(); return totpAt(secret, totpCounter(now)); };

  // ---------- CSRF et origine ----------
  assert.equal((await xavier.request('/admin/posts', { method: 'POST', form: { slug: 'x' } })).status, 403, 'Sans jeton CSRF : refus');
  assert.equal((await xavier.request('/admin/posts', { method: 'POST', form: { _csrf: csrf, slug: 'x' }, headers: { origin: 'https://evil.example' } })).status, 403, 'Autre origine : refus');
  assert.equal((await xavier.request('/admin/posts', { method: 'POST', form: { _csrf: csrf, slug: 'x' }, headers: { 'sec-fetch-site': 'cross-site' } })).status, 403);
  assert.equal((await xavier.request('/admin/posts', { method: 'POST', form: { _csrf: csrf, slug: 'x' }, headers: { origin: 'null' } })).status, 403, 'Origin null refusée');
  // Politique de référent compatible avec le contrôle d'origine (no-referrer ferait envoyer « Origin: null »).
  assert.equal(response.headers.get('referrer-policy'), 'same-origin');

  // ---------- Reconnexion : code Authenticator ----------
  await xavier.request('/admin/logout', { method: 'POST', form: { _csrf: csrf } });
  assert.match((await xavier.request('/admin/')).text, /Se connecter avec Google/);
  await googleLogin(xavier);
  response = await xavier.request('/admin/2fa');
  assert.match(response.text, /Double authentification/);
  csrf = csrfOf(response.text);
  const expired = totpAt(secret, totpCounter(now) - 3);
  assert.equal((await xavier.request('/admin/2fa', { method: 'POST', form: { _csrf: csrf, code: expired } })).status, 401, 'Code expiré refusé');
  const enrollmentCode = totpAt(secret, totpCounter(now));
  assert.equal((await xavier.request('/admin/2fa', { method: 'POST', form: { _csrf: csrf, code: enrollmentCode } })).status, 401, 'Code déjà utilisé refusé');
  response = await xavier.request('/admin/2fa', { method: 'POST', form: { _csrf: csrf, code: code() } });
  assert.equal(response.location, '/admin/');
  response = await xavier.request('/admin/');
  csrf = csrfOf(response.text);
  // Même code Authenticator envoyé deux fois en même temps : une seule action acceptée (remarque Codex, PR n°2).
  {
    const same = code();
    const statuses = (await Promise.all([1, 2].map(() => xavier.request('/admin/settings/email-backup', { method: 'POST', form: { _csrf: csrf, enabled: '0', code: same } })))).map(item => item.status).sort();
    assert.deepEqual(statuses, [303, 401], 'Code consommé une seule fois');
  }

  // ---------- Brouillons ----------
  const today = new Date().toISOString().slice(0, 10);
  const description = "Retour d'expérience de Xavier Trouche sur le pilotage d'un référentiel produits chez Nocika : cadrage, API, priorisation et suivi des livraisons.";
  assert.ok(description.length >= 140 && description.length <= 160);
  const png = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(64)]);
  const postForm = (fields, cover) => {
    const form = new FormData();
    for (const [name, value] of Object.entries(fields)) for (const item of [].concat(value)) form.append(name, item);
    if (cover) form.append('cover_file', new Blob([cover], { type: 'image/png' }), 'couverture.png');
    return form;
  };
  const article = { _csrf: csrf, slug: 'piloter-un-pim', title: 'Piloter un référentiel produits', description, date: today, related: ['realisation:pim-produits', 'experience:nocika'], body: "Introduction.\n\n## Contexte\n\n[À COMPLÉTER avec les chiffres]" };
  response = await xavier.request('/admin/posts', { method: 'POST', multipart: postForm({ ...article, related: [] }) });
  assert.equal(response.status, 422, 'Liaison obligatoire');
  assert.match(response.text, /rattacher/);
  response = await xavier.request('/admin/posts', { method: 'POST', multipart: postForm(article, png) });
  assert.equal(response.location, '/admin/posts/piloter-un-pim?ok=cree');
  assert.equal((await xavier.request('/admin/posts', { method: 'POST', multipart: postForm({ ...article, _csrf: csrf, slug: '../evasion' }) })).status, 400);
  response = await xavier.request('/admin/posts/piloter-un-pim');
  const coverPath = response.text.match(/name="cover" value="(\/blog\/img\/[^"]+)"/)[1];
  assert.match(coverPath, /^\/blog\/img\/piloter-un-pim-[a-z0-9]+\.png$/);
  assert.equal((await xavier.request(`/admin/media/${coverPath.split('/').pop()}`)).status, 200, 'Aperçu de la couverture');
  assert.equal((await client().request(`/admin/media/${coverPath.split('/').pop()}`)).location, '/admin/', 'Images de brouillon non publiques');
  assert.equal((await client().request('/admin/posts/piloter-un-pim')).location, '/admin/', 'Sans cookie : connexion, pas « session expirée »');
  // Second brouillon, jamais publié : ne doit apparaître nulle part sur le site.
  await xavier.request('/admin/posts', { method: 'POST', multipart: postForm({ ...article, slug: 'brouillon-secret', title: 'Sujet confidentiel en préparation', body: 'Texte confidentiel ZQX-SECRET.' }) });

  // ---------- Publication ----------
  response = await xavier.request('/admin/posts/piloter-un-pim/publish', { method: 'POST', form: { _csrf: csrf, code: '123456' } });
  assert.equal(response.status, 401, 'Publication sans code valide refusée');
  response = await xavier.request('/admin/posts/piloter-un-pim/publish', { method: 'POST', form: { _csrf: csrf, code: code() } });
  assert.equal(response.status, 422, 'Repère de brouillon : publication refusée');
  assert.match(response.text, /Repère de brouillon/);
  await assert.rejects(access(config.currentLink), 'Aucune mise en ligne');
  const final = { ...article, body: "Introduction.\n\n## Contexte\n\nLe référentiel diffuse les fiches produits par [API](/realisation/pim-produits).", cover: coverPath };
  await xavier.request('/admin/posts/piloter-un-pim', { method: 'POST', multipart: postForm(final) });
  // Build en échec (couverture manquante) : rien ne change, l'article reste en brouillon.
  await xavier.request('/admin/posts/piloter-un-pim', { method: 'POST', multipart: postForm({ ...final, cover: '/blog/img/absente-0.png' }) });
  response = await xavier.request('/admin/posts/piloter-un-pim/publish', { method: 'POST', form: { _csrf: csrf, code: code() } });
  assert.equal(response.status, 409);
  assert.match(response.text, /Couverture introuvable/);
  assert.equal((await context.store.get('piloter-un-pim')).status, 'brouillon', 'Build en échec : brouillon restauré');
  await assert.rejects(access(config.currentLink));
  await xavier.request('/admin/posts/piloter-un-pim', { method: 'POST', multipart: postForm(final) });
  response = await xavier.request('/admin/posts/piloter-un-pim/publish', { method: 'POST', form: { _csrf: csrf, code: code() } });
  assert.equal(response.location, '/admin/posts/piloter-un-pim?ok=publie', response.text.match(/role="alert">([\s\S]*?)<\/p>/)?.[1]);
  const live = config.currentLink;
  const firstRelease = path.basename(await readlink(live));
  const postHtml = await readFile(path.join(live, 'blog/piloter-un-pim/index.html'), 'utf8');
  assert.match(postHtml, /<h1[^>]*>Piloter un référentiel produits<\/h1>/);
  assert.match(postHtml, /"@type":"BlogPosting"/);
  assert.match(postHtml, new RegExp(`<meta property="og:image" content="https://xaviertrouche.fr${coverPath}"`));
  await access(path.join(live, coverPath));
  assert.match(await readFile(path.join(live, 'blog/index.html'), 'utf8'), /Piloter un référentiel produits/, '/blog/ présent');
  assert.match(await readFile(path.join(live, 'blog/feed.xml'), 'utf8'), /\/blog\/piloter-un-pim\//, 'RSS à jour');
  assert.match(await readFile(path.join(live, 'sitemap.xml'), 'utf8'), /\/blog\/piloter-un-pim\/<\/loc>/, 'Sitemap à jour');
  assert.match(await readFile(path.join(live, 'experience/nocika/index.html'), 'utf8'), /Article sur ce sujet[\s\S]*\/blog\/piloter-un-pim\//, 'Lien retour sur la page liée');
  for (const name of await readdir(live, { recursive: true })) {
    if (!/\.(?:html|js|xml|json|txt)$/.test(name)) continue;
    const content = await readFile(path.join(live, name), 'utf8');
    assert.ok(!content.includes('brouillon-secret') && !content.includes('ZQX-SECRET'), `Brouillon visible dans ${name}`);
  }
  assert.match((await readFile(path.join(live, 'robots.txt'), 'utf8')), /Disallow: \/admin\//);
  assert.ok((await auditEvents()).includes('article_publie') && (await auditEvents()).includes('mise_en_ligne'), 'Publication journalisée');

  // ---------- Droits de la version publiée (incident du 21 décembre : 404 partout) ----------
  const liveDir = await readlink(live);
  for (const name of ['', 'blog', 'blog/piloter-un-pim']) assert.equal((await stat(path.join(liveDir, name))).mode & 0o777, 0o755, `Dossier ${name || '.'} en 755`);
  for (const name of ['index.html', 'blog/index.html', 'blog/feed.xml', 'blog/piloter-un-pim/index.html', 'sitemap.xml']) assert.equal((await stat(path.join(liveDir, name))).mode & 0o777, 0o644, `${name} en 644`);
  assert.deepEqual(await publicReadProblems(path.join(live, 'index.html'), { tree: live }), [], 'Toute la version lisible par un autre utilisateur');
  if (process.getuid?.() === 0) {
    // Lecture réelle par un autre utilisateur (comme www-data pour nginx).
    for (const name of ['index.html', 'blog/piloter-un-pim/index.html', 'blog/feed.xml']) {
      assert.match(execFileSync('runuser', ['-u', 'nobody', '--', 'cat', path.join(live, name)], { encoding: 'utf8' }), /<|xml/, `${name} lisible par nobody`);
    }
  }

  // Modification d'un article publié : la version en ligne ne change pas avant republication.
  await xavier.request('/admin/posts/piloter-un-pim', { method: 'POST', multipart: postForm({ ...final, title: 'Titre en cours de révision' }) });
  assert.equal((await context.store.get('piloter-un-pim')).status, 'modifie');
  assert.equal(path.basename(await readlink(live)), firstRelease);
  assert.doesNotMatch(await readFile(path.join(live, 'blog/piloter-un-pim/index.html'), 'utf8'), /Titre en cours de révision/);

  // ---------- Dépublication, retour arrière ----------
  response = await xavier.request('/admin/posts/piloter-un-pim/unpublish', { method: 'POST', form: { _csrf: csrf, code: code() } });
  assert.equal(response.location, '/admin/posts/piloter-un-pim?ok=depublie');
  assert.notEqual(path.basename(await readlink(live)), firstRelease);
  await assert.rejects(access(path.join(live, 'blog/index.html')), '/blog/ absent sans article publié');
  await assert.rejects(access(path.join(live, 'blog/feed.xml')));
  assert.doesNotMatch(await readFile(path.join(live, 'sitemap.xml'), 'utf8'), /\/blog\//);
  assert.doesNotMatch(await readFile(path.join(live, 'experience/nocika/index.html'), 'utf8'), /Article sur ce sujet/);
  const draft = await context.store.get('piloter-un-pim');
  assert.equal(draft.status, 'brouillon');
  assert.equal(draft.current.fields.title, 'Titre en cours de révision', 'Les modifications en cours sont conservées');
  // Ancienne version restée en 750/640 (construite avant le correctif) : le retour arrière la rend lisible.
  execFileSync('chmod', ['-R', 'o-rwx', path.join(config.releasesDir, firstRelease)]);
  assert.ok((await publicReadProblems(path.join(config.releasesDir, firstRelease, 'index.html'))).length, 'Version illisible simulée');
  response = await xavier.request('/admin/releases/rollback', { method: 'POST', form: { _csrf: csrf, code: code() } });
  assert.equal(response.location, '/admin/?ok=retour');
  assert.equal(path.basename(await readlink(live)), firstRelease, 'Retour à la version précédente');
  assert.deepEqual(await publicReadProblems(path.join(live, 'index.html'), { tree: live }), [], 'Retour arrière : version remise en 755/644');

  // ---------- Suppression d'un article publié ----------
  await xavier.request('/admin/posts/piloter-un-pim', { method: 'POST', multipart: postForm(final) });
  await xavier.request('/admin/posts/piloter-un-pim/publish', { method: 'POST', form: { _csrf: csrf, code: code() } });
  await access(path.join(live, 'blog/piloter-un-pim/index.html'));
  response = await xavier.request('/admin/posts/piloter-un-pim/delete', { method: 'POST', form: { _csrf: csrf, confirm: 'autre', code: code() } });
  assert.equal(response.status, 422, 'Confirmation obligatoire');
  response = await xavier.request('/admin/posts/piloter-un-pim/delete', { method: 'POST', form: { _csrf: csrf, confirm: 'piloter-un-pim', code: code() } });
  assert.equal(response.location, '/admin/?ok=supprime');
  await assert.rejects(access(path.join(live, 'blog/piloter-un-pim/index.html')), 'Article supprimé retiré du site');
  assert.equal((await xavier.request('/admin/posts/piloter-un-pim')).status, 404);
  const releases = await context.publisher.list();
  assert.ok(releases.length <= config.keepReleases, 'Anciennes versions purgées');

  // ---------- Scénario réel du 21 décembre : brouillon lié à deux contenus, pause, publication ----------
  const simgame = {
    _csrf: csrf, slug: 'simgame-p1-cadrer-avant-de-coder', title: 'SimGame P1 : cadrer avant de coder', date: today,
    description: "Phase 1 de SimGame à l'Institut G4 : Xavier Trouche, PMO, raconte comment cadrer besoin, planning et rôles avant d'écrire la première ligne de code.",
    related: ['realisation:simulation-pmo', 'formation:cycle-ingenieur-g4'],
    body: "Introduction.\n\n## Cadrer d'abord\n\nLe planning et les comités ont précédé le code.",
  };
  assert.ok(simgame.description.length >= 140 && simgame.description.length <= 160, `${simgame.description.length}`);
  response = await xavier.request('/admin/posts', { method: 'POST', multipart: postForm(simgame) });
  assert.equal(response.location, '/admin/posts/simgame-p1-cadrer-avant-de-coder?ok=cree');
  // Pause de 3 h pendant la relecture, puis redémarrage du service (corrections de droits, mise à jour…).
  now += 3 * 60 * 60 * 1000;
  await context.sessions.flush();
  context = await createContext(config, { format, clock });
  handler = context.handler;
  response = await xavier.request('/admin/posts/simgame-p1-cadrer-avant-de-coder');
  assert.equal(response.status, 200, 'Même session après 3 h et un redémarrage du service');
  response = await xavier.request('/admin/posts/simgame-p1-cadrer-avant-de-coder/publish', { method: 'POST', form: { _csrf: csrf, code: code() } });
  assert.equal(response.location, '/admin/posts/simgame-p1-cadrer-avant-de-coder?ok=publie', response.text.match(/role="alert">([\s\S]*?)<\/p>/)?.[1]);
  assert.match(await readFile(path.join(live, 'blog/index.html'), 'utf8'), /SimGame P1 : cadrer avant de coder/, '/blog/ liste l\'article');
  assert.match(await readFile(path.join(live, 'blog/simgame-p1-cadrer-avant-de-coder/index.html'), 'utf8'), /"@type":"BlogPosting"/, 'Page de l\'article');
  assert.match(await readFile(path.join(live, 'blog/feed.xml'), 'utf8'), /\/blog\/simgame-p1-cadrer-avant-de-coder\//, 'RSS');
  for (const linked of ['realisation/simulation-pmo', 'experience/simgame-g4']) {
    assert.match(await readFile(path.join(live, linked, 'index.html'), 'utf8'), /Article sur ce sujet[\s\S]*\/blog\/simgame-p1-cadrer-avant-de-coder\//, `Lien retour sur /${linked}`);
  }

  // ---------- Publication impossible : message explicite, jamais « Erreur interne » ----------
  const isRoot = process.getuid?.() === 0;
  const installationProblems = async () => (await checkInstallation(config)).filter(problem => !isRoot || !/tourne en root/.test(problem));
  assert.deepEqual(await installationProblems(), [], 'Installation de test complète');
  // admin:check : current illisible pour un autre utilisateur que celui du service -> signalé.
  await chmod(path.join(live, 'index.html'), 0o640);
  assert.ok((await installationProblems()).some(problem => /illisible pour nginx.*index\.html \(640\) : non lisible/.test(problem)), 'check : index.html en 640 signalé');
  await chmod(path.join(live, 'index.html'), 0o644);
  await chmod(await readlink(live), 0o750);
  assert.ok((await installationProblems()).some(problem => /illisible pour nginx.*\(750\) : non traversable/.test(problem)), 'check : version en 750 signalée');
  await makePublicTree(await readlink(live));
  assert.deepEqual(await installationProblems(), []);
  const target = await readlink(live);
  await unlink(live);
  await mkdir(live);
  assert.ok((await installationProblems()).some(problem => /pas un lien symbolique|vrai dossier/.test(problem) || /lien symbolique créé par/.test(problem)), 'Vérification : current n\'est pas un lien');
  assert.match((await xavier.request('/admin/')).text, /Installation incomplète[\s\S]*current est un vrai dossier/, 'Problème signalé sur le tableau de bord');
  await xavier.request('/admin/posts', { method: 'POST', multipart: postForm({ ...simgame, slug: 'echec-de-bascule', title: 'Article dont la bascule échoue', description: "Article de test dont la mise en ligne échoue volontairement : la cause doit s'afficher clairement dans l'admin, sans erreur interne ni site modifié." }) });
  response = await xavier.request('/admin/posts/echec-de-bascule/publish', { method: 'POST', form: { _csrf: csrf, code: code() } });
  assert.equal(response.status, 409);
  assert.doesNotMatch(response.text, /Erreur interne/);
  assert.match(response.text, /La publication a échoué, le site en ligne n&#39;a pas changé\. Cause : Bascule impossible : .*vrai dossier, pas un lien symbolique/);
  assert.equal((await context.store.get('echec-de-bascule')).status, 'brouillon', 'Article resté brouillon');
  assert.ok((await auditEvents()).includes('publication_echec'));
  await rm(live, { recursive: true });
  await symlink(target, live);
  assert.ok((await lstat(live)).isSymbolicLink());
  await xavier.request('/admin/posts/echec-de-bascule/delete', { method: 'POST', form: { _csrf: csrf, confirm: 'echec-de-bascule', code: code() } });

  // ---------- Sauvegarde et restauration ----------
  const archive = await backup(config);
  await rm(path.join(config.postsDir, 'drafts', 'brouillon-secret.md'));
  await assert.rejects(access(path.join(config.postsDir, 'drafts', 'brouillon-secret.md')));
  await restore(config, archive);
  assert.match(await readFile(path.join(config.postsDir, 'drafts', 'brouillon-secret.md'), 'utf8'), /ZQX-SECRET/, 'Brouillon restauré');
  assert.ok((await readFile(config.stateFile, 'utf8')).includes('"totp"'), 'État restauré');
  const evil = path.join(root, 'evil.tar.gz');
  await mkdir(path.join(root, 'evil'), { recursive: true });
  await writeFile(path.join(root, 'evil', 'x'), 'x');
  (await import('node:child_process')).execFileSync('tar', ['-czf', evil, '-C', root, '--transform=s,^,../,', 'evil/x'], { stdio: 'ignore' });
  await assert.rejects(restore(config, evil), /hors du dossier/, 'Archive malveillante refusée');

  // ---------- Code de secours par e-mail ----------
  response = await xavier.request('/admin/securite');
  assert.match(response.text, /Désactivé/);
  response = await xavier.request('/admin/settings/email-backup', { method: 'POST', form: { _csrf: csrf, enabled: '1', code: code() } });
  assert.equal(response.location, '/admin/securite?ok=email-active');
  await xavier.request('/admin/logout', { method: 'POST', form: { _csrf: csrf } });
  await googleLogin(xavier);
  response = await xavier.request('/admin/2fa');
  assert.match(response.text, /Recevoir un code par e-mail/);
  csrf = csrfOf(response.text);
  assert.equal((await xavier.request('/admin/2fa/email', { method: 'POST', form: { _csrf: csrf } })).location, '/admin/2fa?ok=email-envoye');
  assert.equal(mails.length, 1);
  assert.deepEqual(mails[0].to, ['xavier@example.org'], "Envoi uniquement à l'adresse autorisée");
  assert.equal(mails[0].authorization, 'Bearer re_test');
  assert.equal(mails[0].from, 'Admin xaviertrouche.fr <onboarding@resend.dev>', 'Expéditeur de test Resend par défaut');
  const emailCode = mails[0].text.match(/\b(\d{8})\b/)[1];
  assert.ok((await auditEvents()).includes('code_email_envoye'));
  response = await xavier.request('/admin/2fa', { method: 'POST', form: { _csrf: csrf, code: emailCode } });
  assert.equal(response.location, '/admin/', 'Connexion avec le code e-mail');
  response = await xavier.request('/admin/');
  csrf = csrfOf(response.text);
  response = await xavier.request('/admin/settings/email-backup', { method: 'POST', form: { _csrf: csrf, enabled: '0', code: code() } });
  assert.equal(response.location, '/admin/securite?ok=email-desactive');

  // ---------- Code de récupération (usage unique) ----------
  await xavier.request('/admin/logout', { method: 'POST', form: { _csrf: csrf } });
  await googleLogin(xavier);
  response = await xavier.request('/admin/2fa');
  assert.doesNotMatch(response.text, /Recevoir un code par e-mail/, 'Code e-mail désactivé');
  csrf = csrfOf(response.text);
  assert.equal((await xavier.request('/admin/2fa/email', { method: 'POST', form: { _csrf: csrf } })).status, 403);
  assert.equal((await xavier.request('/admin/2fa', { method: 'POST', form: { _csrf: csrf, code: recoveryCodes[0].toLowerCase() } })).location, '/admin/');
  await xavier.request('/admin/logout', { method: 'POST', form: { _csrf: csrfOf((await xavier.request('/admin/')).text) } });
  await googleLogin(xavier);
  csrf = csrfOf((await xavier.request('/admin/2fa')).text);
  assert.equal((await xavier.request('/admin/2fa', { method: 'POST', form: { _csrf: csrf, code: recoveryCodes[0] } })).status, 401, 'Code de récupération déjà utilisé');

  // ---------- Blocage après 5 codes faux ----------
  for (let attempt = 1; attempt < 5; attempt++) assert.equal((await xavier.request('/admin/2fa', { method: 'POST', form: { _csrf: csrf, code: '000001' } })).status, 401);
  assert.equal((await xavier.request('/admin/2fa', { method: 'POST', form: { _csrf: csrf, code: code() } })).status, 429, 'Compte bloqué : même un bon code est refusé');
  assert.ok((await auditEvents()).includes('code_bloque'));
  context.limiter.reset('code:acct:xavier@example.org');
  context.limiter.reset('code:ip:127.0.0.1');
  assert.equal((await xavier.request('/admin/2fa', { method: 'POST', form: { _csrf: csrf, code: code() } })).location, '/admin/');
  csrf = csrfOf((await xavier.request('/admin/')).text);

  // ---------- Réenrôlement puis désactivation ----------
  response = await xavier.request('/admin/2fa/reenroll', { method: 'POST', form: { _csrf: csrf, code: code() } });
  assert.equal(response.location, '/admin/2fa/enroll');
  response = await xavier.request('/admin/2fa/enroll');
  const secret2 = response.text.match(/<code class="secret">([A-Z2-7 ]+)<\/code>/)[1].replace(/ /g, '');
  assert.notEqual(secret2, secret);
  response = await xavier.request('/admin/2fa/enroll', { method: 'POST', form: { _csrf: csrfOf(response.text), code: totpAt(secret2, totpCounter(now)) } });
  const newCodes = [...response.text.matchAll(/<li><code>([A-Z0-9-]{12})<\/code><\/li>/g)].map(match => match[1]);
  assert.equal(newCodes.length, 10);
  csrf = csrfOf((await xavier.request('/admin/')).text);
  tick();
  assert.equal((await xavier.request('/admin/2fa/disable', { method: 'POST', form: { _csrf: csrf, code: totpAt(secret, totpCounter(now)) } })).status, 401, 'Ancien téléphone refusé après réenrôlement');
  tick();
  response = await xavier.request('/admin/2fa/disable', { method: 'POST', form: { _csrf: csrf, code: totpAt(secret2, totpCounter(now)) } });
  assert.equal(response.location, '/admin/?ok=2fa-desactivee');
  assert.match((await xavier.request('/admin/')).text, /Se connecter avec Google/, 'Sessions fermées');
  await googleLogin(xavier);
  assert.equal((await xavier.request('/admin/2fa')).location, '/admin/2fa/enroll', 'Nouvel enrôlement obligatoire');

  // Changement de compte Google derrière la même adresse : refusé.
  assert.equal((await googleLogin(client(), { sub: 'autre-sub' })).status, 403, 'Identifiant Google stable vérifié');

  // ---------- reset-2fa en ligne de commande : sessions enregistrées révoquées (remarque Codex, PR n°2) ----------
  response = await xavier.request('/admin/2fa/enroll');
  const secret3 = response.text.match(/<code class="secret">([A-Z2-7 ]+)<\/code>/)[1].replace(/ /g, '');
  await xavier.request('/admin/2fa/enroll', { method: 'POST', form: { _csrf: csrfOf(response.text), code: totpAt(secret3, totpCounter(now)) } });
  assert.equal((await xavier.request('/admin/')).status, 200, 'Session complète avant reset-2fa');
  await context.sessions.flush();
  await context.state.flush();
  // Service arrêté, reset-2fa, service redémarré.
  assert.equal((await resetTwoFactor(config, 'xavier@example.org')).revoked, 1);
  assert.doesNotMatch(await readFile(path.join(config.dataDir, 'sessions.json'), 'utf8'), /xavier@example\.org/, 'sessions.json purgé');
  context = await createContext(config, { format, clock });
  handler = context.handler;
  assert.match((await xavier.request('/admin/')).text, /Se connecter avec Google/, 'Ancienne session refusée après reset-2fa');

  // ---------- IndexNow après bascule : résultat journalisé, jamais d'exception ----------
  const notified = [];
  const indexPublisher = createPublisher({ ...config, indexNow: true }, { audit: context.audit, logger: { info() {}, warn() {} }, indexNow: async options => { notified.push(options.outDir); return { ok: false, error: 'site non vérifié en ligne' }; } });
  assert.equal((await indexPublisher.notifyIndexNow()).ok, false);
  assert.deepEqual(notified, [config.currentLink], 'IndexNow lit le sitemap de la version en ligne');
  assert.ok((await context.audit.tail(5)).some(entry => entry.event === 'indexnow' && /non vérifié/.test(entry.error)), 'Échec IndexNow journalisé');

  console.log('Admin en ligne vérifiée : connexion Google, 2FA, CSRF, brouillons, publication, dépublication, retour arrière, suppression, sauvegarde, e-mail de secours.');
} finally {
  process.umask(previousUmask);
  for (const server of servers) server.close();
  await rm(root, { recursive: true, force: true });
}
