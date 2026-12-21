// Service d'admin du blog en ligne : HTTP sur 127.0.0.1, derrière nginx (location /admin/).
// Connexion Google réservée à la liste blanche, puis code Authenticator ; sessions en mémoire ;
// CSRF sur toutes les écritures ; code Authenticator du moment exigé pour chaque action sensible.
import { readFile } from 'node:fs/promises';
import qrcode from 'qrcode-generator';
import { AuthRefused } from './google.mjs';
import { PostError } from './posts.mjs';
import { PublishError } from './publisher.mjs';
import { describeError } from './errors.mjs';
import {
  checkCode, decrypt, encrypt, hashCode, isRecoveryCodeShape, newEmailCode, newRecoveryCodes, newTotpSecret, otpauthUri, safeEqual, verifyTotp,
} from './security.mjs';
import * as views from './views.mjs';

const MINUTE = 60_000;
const LIMITS = {
  request: [300, MINUTE], // toutes requêtes, par IP
  authStart: [20, 10 * MINUTE], // départs vers Google, par IP
  codeAccount: [5, 15 * MINUTE], // codes faux, par compte : blocage 15 min
  codeIp: [10, 15 * MINUTE], // codes faux, par IP
  emailSend: [3, 60 * MINUTE], // codes de secours envoyés, par compte
};
const MAX_FORM = 2 * 1024 * 1024;
const MAX_MULTIPART = 5 * 1024 * 1024;

class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

export function createAdminApp({ config, google, mailer, state, audit, sessions, limiter, store, publisher, format, clock = () => Date.now(), checkInstallation = async () => [] }) {
  // Vérification de l'installation (droits, lien current, Git…) : résultat gardé 1 min, affiché sur le tableau de bord.
  let installation = { at: 0, problems: [] };
  const installationProblems = async () => {
    if (clock() - installation.at > 60_000) installation = { at: clock(), problems: await checkInstallation().catch(error => [describeError(error)]) };
    return installation.problems;
  };
  const cookieName = config.cookieSecure ? '__Host-xt_admin' : 'xt_admin';
  const flowCookie = config.cookieSecure ? '__Host-xt_oauth' : 'xt_oauth';
  const flows = new Map(); // state OAuth -> { flow, expires }

  // ---------- Réponses ----------
  function securityHeaders(response) {
    response.setHeader('Content-Security-Policy', "default-src 'none'; style-src 'self'; img-src 'self' data:; form-action 'self'; frame-ancestors 'none'; base-uri 'none'");
    response.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');
    response.setHeader('X-Frame-Options', 'DENY');
    response.setHeader('X-Content-Type-Options', 'nosniff');
    // same-origin et non no-referrer : avec no-referrer, le navigateur envoie « Origin: null » sur les
    // formulaires, que le contrôle CSRF refuserait. Aucun référent n'est envoyé aux autres sites.
    response.setHeader('Referrer-Policy', 'same-origin');
    response.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
    response.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
    response.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
    response.setHeader('Cache-Control', 'no-store');
    if (config.cookieSecure) response.setHeader('Strict-Transport-Security', 'max-age=31536000');
  }
  const send = (response, status, body, type = 'text/html; charset=utf-8') => {
    response.statusCode = status;
    response.setHeader('Content-Type', type);
    response.end(body);
  };
  const redirect = (response, location, status = 303) => { response.statusCode = status; response.setHeader('Location', location); response.end(); };
  // SameSite=Lax : le cookie accompagne aussi l'ouverture de l'admin depuis un lien externe (chat, e-mail,
  // favori synchronisé…). Avec Strict, une telle ouverture arrivait sans cookie et ressemblait à une
  // session expirée. Les écritures restent protégées par le jeton CSRF et le contrôle d'origine.
  const cookie = (name, value, { maxAge, sameSite = 'Lax' } = {}) =>
    `${name}=${value}; Path=/; HttpOnly; SameSite=${sameSite}${config.cookieSecure ? '; Secure' : ''}${maxAge !== undefined ? `; Max-Age=${maxAge}` : ''}`;
  const setSession = (response, token) => response.appendHeader('Set-Cookie', cookie(cookieName, token));
  const clearSession = response => response.appendHeader('Set-Cookie', cookie(cookieName, '', { maxAge: 0 }));

  // ---------- Requêtes ----------
  const parseCookies = header => Object.fromEntries((header ?? '').split(';').map(part => part.trim().split('=')).filter(([key, value]) => key && value !== undefined).map(([key, ...rest]) => [key, rest.join('=')]));
  const clientIp = request => (config.trustProxy && request.headers['x-real-ip']) || request.socket.remoteAddress || 'inconnue';

  async function readBody(request, limit) {
    const chunks = [];
    let size = 0;
    for await (const chunk of request) {
      size += chunk.length;
      if (size > limit) throw new HttpError(413, 'Envoi trop volumineux.');
      chunks.push(chunk);
    }
    return Buffer.concat(chunks);
  }

  /** Formulaires : application/x-www-form-urlencoded ou multipart/form-data (couverture). */
  async function readForm(request) {
    const type = request.headers['content-type'] ?? '';
    const fields = {}, files = {};
    const add = (name, value) => { if (name in fields) fields[name] = [].concat(fields[name], value); else fields[name] = value; };
    if (type.startsWith('application/x-www-form-urlencoded')) {
      for (const [name, value] of new URLSearchParams((await readBody(request, MAX_FORM)).toString('utf8'))) add(name, value);
    } else if (type.startsWith('multipart/form-data')) {
      const boundary = type.match(/boundary=(?:"([^"]+)"|([^;]+))/i)?.slice(1).find(Boolean);
      if (!boundary) throw new HttpError(400, 'Formulaire invalide.');
      const body = await readBody(request, MAX_MULTIPART);
      const delimiter = Buffer.from(`--${boundary}`);
      let position = body.indexOf(delimiter);
      while (position !== -1) {
        position += delimiter.length;
        if (body.subarray(position, position + 2).toString() === '--') break;
        position += 2;
        const next = body.indexOf(delimiter, position);
        if (next === -1) break;
        const part = body.subarray(position, next - 2);
        const split = part.indexOf('\r\n\r\n');
        if (split !== -1) {
          const headers = part.subarray(0, split).toString('utf8');
          const content = part.subarray(split + 4);
          const disposition = headers.match(/content-disposition:[^\r\n]*/i)?.[0] ?? '';
          const name = disposition.match(/\bname="([^"]*)"/)?.[1];
          const filename = disposition.match(/\bfilename="([^"]*)"/)?.[1];
          if (name && filename !== undefined) { if (content.length) files[name] = { filename, content }; } else if (name) add(name, content.toString('utf8'));
        }
        position = next;
      }
    } else throw new HttpError(415, 'Type de formulaire non accepté.');
    return { fields, files };
  }

  /** CSRF : jeton de session dans le formulaire, et requête venue de l'admin elle-même. */
  function checkCsrf(request, session, fields) {
    const origin = request.headers.origin;
    const site = request.headers['sec-fetch-site'];
    if (origin && origin !== config.publicOrigin) throw new HttpError(403, 'Origine refusée.');
    if (site && site !== 'same-origin') throw new HttpError(403, 'Origine refusée.');
    if (!session || typeof fields._csrf !== 'string' || !safeEqual(fields._csrf, session.csrf)) throw new HttpError(403, 'Formulaire expiré : recharger la page.');
  }

  // ---------- Codes ----------
  const accountOf = session => state.account(session.email);
  const lockedMessage = 'Trop de codes incorrects : réessayer dans 15 minutes.';

  /** Vérifie un code (Authenticator, et selon le cas récupération ou e-mail) avec limitation et journal. */
  async function verifyCode(session, ip, rawCode, { recovery = false, email = false, action }) {
    const code = String(rawCode ?? '').trim();
    const accountKey = `code:acct:${session.email}`, ipKey = `code:ip:${ip}`;
    if (limiter.blocked(accountKey, ...LIMITS.codeAccount) || limiter.blocked(ipKey, ...LIMITS.codeIp)) {
      audit.log('code_bloque', { email: session.email, ip, action });
      throw new HttpError(429, lockedMessage);
    }
    // Vérification et consommation en une seule opération de la file d'écriture de l'état : sinon deux
    // requêtes simultanées liraient le même dernier pas utilisé et accepteraient toutes deux le même code.
    const method = await state.consume(session.email, account => {
      if (/^\d{6}$/.test(code) && account.totp) {
        const counter = verifyTotp(decrypt(config.encryptionKey, account.totp.box), code, { lastCounter: account.totp.lastCounter, now: clock() });
        if (counter !== null) { account.totp.lastCounter = counter; return 'totp'; }
      } else if (recovery && isRecoveryCodeShape(code)) {
        const index = account.recovery.findIndex(hash => checkCode(code, hash));
        if (index >= 0) { account.recovery.splice(index, 1); return 'recuperation'; }
      } else if (email && /^\d{8}$/.test(code) && account.emailBackup.enabled && account.emailCode) {
        if (clock() < account.emailCode.expires && checkCode(code, account.emailCode.hash)) { account.emailCode = null; return 'email'; }
      }
      return null;
    });
    if (!method) {
      limiter.hit(accountKey, ...LIMITS.codeAccount);
      limiter.hit(ipKey, ...LIMITS.codeIp);
      audit.log('code_refuse', { email: session.email, ip, action });
      throw new HttpError(401, 'Code incorrect ou expiré.');
    }
    limiter.reset(accountKey);
    audit.log('code_accepte', { email: session.email, ip, action, method });
    return method;
  }

  // ---------- Pages ----------
  const relatedChoices = () => ({ options: format.relatedOptions, types: format.relatedTypes, categories: [...format.blogCategories] });
  const postInput = (fields, files) => ({
    title: fields.title, description: fields.description, date: fields.date, category: fields.category || '',
    related: [].concat(fields.related ?? []), body: fields.body ?? '', cover: fields.remove_cover ? '' : fields.cover || '',
  });
  const coverUrl = cover => cover ? `/admin/media/${cover.split('/').pop()}` : '';
  const formValues = view => ({ ...view.current.fields, related: (view.current.fields.related ?? '').split(',').map(key => key.trim()).filter(Boolean), body: view.current.body });

  async function renderDashboard(response, session, { notice, error, status = 200 } = {}) {
    send(response, status, views.dashboardPage({ session, posts: await store.list(), releases: await publisher.list(), problems: await installationProblems(), notice, error }));
  }

  async function renderPost(response, session, slug, { input, notice, error, status = 200 } = {}) {
    const post = await store.get(slug);
    const values = input ?? formValues(post);
    send(response, status, views.postForm({ session, slug, post, input: values, coverUrl: coverUrl(values.cover), notice, error, ...relatedChoices() }));
  }

  function enrollView(response, session, { error, status = 200 } = {}) {
    if (!session.pendingSecret) session.pendingSecret = newTotpSecret();
    const qr = qrcode(0, 'M');
    qr.addData(otpauthUri({ secret: session.pendingSecret, account: session.email, issuer: 'xaviertrouche.fr admin' }));
    qr.make();
    send(response, status, views.enrollPage({ session, secret: session.pendingSecret, qrSvg: qr.createSvgTag({ cellSize: 4, margin: 2, scalable: true }), error, reenroll: session.stage === 'full' }));
  }

  /**
   * Publication, dépublication, suppression : modification des fichiers puis mise en ligne ; tout est
   * remis en état si une étape échoue. Toute erreur ressort avec sa cause (PublishError ou PostError).
   */
  async function changeAndDeploy(slug, change, { reason, by }) {
    let restore = null;
    try {
      restore = await store.snapshot(slug);
      await change();
      return await publisher.deploy({ reason: `${reason}:${slug}`, by });
    } catch (error) {
      let restoreFailure = '';
      if (restore) await restore().catch(failure => { restoreFailure = ` Attention : l'article n'a pas pu être remis dans son état d'avant (${describeError(failure)}).`; });
      if (error instanceof PostError && !restoreFailure) throw error;
      const cause = error instanceof PublishError || error instanceof PostError ? error.message : `préparation de l'article impossible : ${describeError(error)}`;
      throw new PublishError(cause + restoreFailure);
    }
  }

  // ---------- Routage ----------
  return async function handle(request, response) {
    securityHeaders(response);
    const ip = clientIp(request);
    const url = new URL(request.url ?? '/', 'http://admin.local');
    const pathname = url.pathname;
    // HEAD traité comme GET (Node n'envoie pas le corps de la réponse).
    const method = request.method === 'HEAD' ? 'GET' : request.method ?? 'GET';
    const cookies = parseCookies(request.headers.cookie);
    let session = sessions.get(cookies[cookieName]);
    // Session complète d'un compte sans 2FA (réinitialisée en ligne de commande, état restauré…) : révoquée.
    if (session?.stage === 'full' && !state.account(session.email).totp) { sessions.destroyAll(session.email); session = null; }
    const notice = views.MESSAGES[url.searchParams.get('ok')] ?? null;
    try {
      if (!limiter.hit(`req:${ip}`, ...LIMITS.request)) throw new HttpError(429, 'Trop de requêtes.');
      if (pathname === '/admin') return redirect(response, '/admin/', 301);
      if (pathname === '/admin/static/admin.css' && method === 'GET') {
        response.setHeader('Cache-Control', 'public, max-age=3600');
        return send(response, 200, views.CSS, 'text/css; charset=utf-8');
      }
      if (method !== 'GET' && method !== 'POST') throw new HttpError(405, 'Méthode non autorisée.');

      // --- Connexion Google ---
      if (pathname === '/admin/auth/google' && method === 'GET') {
        if (!limiter.hit(`auth:${ip}`, ...LIMITS.authStart)) throw new HttpError(429, 'Trop de tentatives de connexion : réessayer plus tard.');
        const { flow, url: target } = google.start();
        for (const [key, item] of flows) if (item.expires < Date.now()) flows.delete(key);
        flows.set(flow.state, { flow, expires: Date.now() + 10 * MINUTE });
        // SameSite=Lax : ce cookie doit revenir avec la redirection depuis Google.
        response.appendHeader('Set-Cookie', cookie(flowCookie, flow.state, { maxAge: 600, sameSite: 'Lax' }));
        return redirect(response, target, 302);
      }
      if (pathname === '/admin/auth/google/callback' && method === 'GET') {
        const stateParam = url.searchParams.get('state') ?? '';
        const pending = flows.get(stateParam);
        flows.delete(stateParam);
        response.appendHeader('Set-Cookie', cookie(flowCookie, '', { maxAge: 0, sameSite: 'Lax' }));
        try {
          if (!pending || pending.expires < Date.now() || !cookies[flowCookie] || !safeEqual(cookies[flowCookie], stateParam)) throw new AuthRefused('state invalide');
          if (url.searchParams.get('error')) throw new AuthRefused(`google : ${url.searchParams.get('error')}`);
          const identity = await google.finish({ code: url.searchParams.get('code'), flow: pending.flow });
          const account = state.account(identity.email);
          if (account.sub && account.sub !== identity.sub) throw new AuthRefused('identifiant Google différent');
          if (!account.sub) await state.update(identity.email, item => { item.sub = identity.sub; });
          sessions.destroy(session);
          const created = sessions.create({ email: identity.email, stage: account.totp ? 'mfa' : 'enroll' });
          setSession(response, created.token);
          audit.log('google_ok', { email: identity.email, ip });
          return send(response, 200, views.continuePage('/admin/2fa'));
        } catch (error) {
          if (!(error instanceof AuthRefused)) throw error;
          audit.log('connexion_refusee', { ip, reason: error.reason });
          return send(response, 403, views.refusedPage());
        }
      }

      // --- Double authentification ---
      if (pathname === '/admin/2fa' || pathname.startsWith('/admin/2fa/')) {
        if (!session) return redirect(response, cookies[cookieName] ? '/admin/?ok=expire' : '/admin/');
        const account = accountOf(session);
        const emailBackup = account.emailBackup.enabled && mailer.configured;
        if (pathname === '/admin/2fa' && method === 'GET') {
          if (session.stage === 'full') return redirect(response, '/admin/');
          if (session.stage === 'enroll') return redirect(response, '/admin/2fa/enroll');
          return send(response, 200, views.verifyPage({ session, emailBackup, notice }));
        }
        if (pathname === '/admin/2fa/enroll' && method === 'GET') {
          if (session.stage === 'mfa' || (session.stage === 'full' && !session.reenroll)) return redirect(response, '/admin/2fa');
          return enrollView(response, session);
        }
        const { fields } = await readForm(request);
        checkCsrf(request, session, fields);
        if (pathname === '/admin/2fa' && method === 'POST' && session.stage === 'mfa') {
          try {
            const via = await verifyCode(session, ip, fields.code, { recovery: true, email: emailBackup, action: 'connexion' });
            const rotated = sessions.rotate(session, { stage: 'full' });
            setSession(response, rotated.token);
            audit.log('connexion', { email: session.email, ip, via });
            return redirect(response, '/admin/');
          } catch (error) {
            if (!(error instanceof HttpError)) throw error;
            return send(response, error.status, views.verifyPage({ session, emailBackup, error: error.message }));
          }
        }
        if (pathname === '/admin/2fa/email' && method === 'POST' && session.stage === 'mfa') {
          if (!emailBackup) throw new HttpError(403, 'Code par e-mail désactivé.');
          if (!limiter.hit(`mail:${session.email}`, ...LIMITS.emailSend) || !limiter.hit(`mail:${ip}`, ...LIMITS.emailSend)) {
            audit.log('code_email_limite', { email: session.email, ip });
            return send(response, 429, views.verifyPage({ session, emailBackup, error: "Trop d'envois : réessayer dans une heure." }));
          }
          const code = newEmailCode();
          await state.update(session.email, item => { item.emailCode = { hash: hashCode(code), expires: clock() + 10 * MINUTE }; });
          try { await mailer.sendCode(session.email, code); } catch (error) {
            audit.log('code_email_echec', { email: session.email, ip, error: error.message });
            return send(response, 502, views.verifyPage({ session, emailBackup, error: "L'envoi de l'e-mail a échoué." }));
          }
          audit.log('code_email_envoye', { email: session.email, ip });
          return redirect(response, '/admin/2fa?ok=email-envoye');
        }
        if (pathname === '/admin/2fa/enroll' && method === 'POST' && (session.stage === 'enroll' || session.reenroll)) {
          const pendingSecret = session.pendingSecret;
          const counter = pendingSecret ? verifyTotp(pendingSecret, String(fields.code ?? '').trim(), { now: clock() }) : null;
          // Secret retiré aussitôt (avant toute attente) : un second envoi simultané ne peut pas enrôler deux fois.
          if (counter !== null) delete session.pendingSecret;
          if (counter === null) {
            limiter.hit(`code:ip:${ip}`, ...LIMITS.codeIp);
            audit.log('enrolement_code_refuse', { email: session.email, ip });
            return enrollView(response, session, { error: 'Code incorrect : vérifier l\'heure du téléphone et réessayer.', status: 401 });
          }
          const codes = newRecoveryCodes();
          try {
            await state.update(session.email, item => {
              item.totp = { box: encrypt(config.encryptionKey, pendingSecret), lastCounter: counter, enrolledAt: new Date().toISOString() };
              item.recovery = codes.map(hashCode);
              item.emailCode = null;
            });
          } catch (error) { session.pendingSecret = pendingSecret; throw error; }
          sessions.destroyAll(session.email);
          const rotated = sessions.create({ email: session.email, stage: 'full' });
          setSession(response, rotated.token);
          audit.log(session.reenroll ? '2fa_reenrolee' : '2fa_activee', { email: session.email, ip });
          return send(response, 200, views.recoveryCodesPage({ session: rotated.session, codes }));
        }
        if (session.stage !== 'full') throw new HttpError(403, 'Accès refusé.');
        if (pathname === '/admin/2fa/reenroll' && method === 'POST') {
          try { await verifyCode(session, ip, fields.code, { recovery: true, action: '2fa_reenroler' }); } catch (error) {
            if (!(error instanceof HttpError)) throw error;
            return send(response, error.status, views.securityPage({ session, account: accountOf(session), mailerConfigured: mailer.configured, error: error.message }));
          }
          session.reenroll = true;
          session.pendingSecret = newTotpSecret();
          return redirect(response, '/admin/2fa/enroll');
        }
        if (pathname === '/admin/2fa/disable' && method === 'POST') {
          try { await verifyCode(session, ip, fields.code, { recovery: true, action: '2fa_desactiver' }); } catch (error) {
            if (!(error instanceof HttpError)) throw error;
            return send(response, error.status, views.securityPage({ session, account: accountOf(session), mailerConfigured: mailer.configured, error: error.message }));
          }
          await state.update(session.email, item => { item.totp = null; item.recovery = []; item.emailCode = null; });
          sessions.destroyAll(session.email);
          clearSession(response);
          audit.log('2fa_desactivee', { email: session.email, ip });
          return redirect(response, '/admin/?ok=2fa-desactivee');
        }
        throw new HttpError(404, 'Page introuvable.');
      }

      if (pathname === '/admin/logout' && method === 'POST') {
        const { fields } = await readForm(request);
        if (session) { checkCsrf(request, session, fields); audit.log('deconnexion', { email: session.email, ip }); }
        sessions.destroy(session);
        clearSession(response);
        return redirect(response, '/admin/?ok=deconnecte');
      }

      // --- Tout le reste : session complète obligatoire ---
      if (!session) {
        if (pathname === '/admin/' && method === 'GET') return send(response, 200, views.loginPage({ notice }));
        // « Session expirée » seulement si une session existait ; sinon simple invitation à se connecter.
        return redirect(response, cookies[cookieName] ? '/admin/?ok=expire' : '/admin/');
      }
      if (session.stage !== 'full') return redirect(response, '/admin/2fa');
      const by = session.email;

      if (pathname === '/admin/' && method === 'GET') return renderDashboard(response, session, { notice });
      if (pathname === '/admin/journal' && method === 'GET') return send(response, 200, views.journalPage({ session, entries: await audit.tail(200) }));
      if (pathname === '/admin/securite' && method === 'GET') return send(response, 200, views.securityPage({ session, account: accountOf(session), mailerConfigured: mailer.configured, notice }));
      if (pathname === '/admin/posts/new' && method === 'GET') {
        return send(response, 200, views.postForm({ session, isNew: true, input: { date: new Date().toISOString().slice(0, 10) }, ...relatedChoices() }));
      }
      const media = pathname.match(/^\/admin\/media\/([^/]+)$/);
      if (media && method === 'GET') {
        const file = store.coverFile(media[1]);
        const content = file && await readFile(file).catch(() => null);
        if (!content) throw new HttpError(404, 'Image introuvable.');
        response.setHeader('Content-Security-Policy', "default-src 'none'; sandbox");
        return send(response, 200, content, { png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp' }[media[1].split('.').pop()]);
      }

      if (method === 'POST') {
        const { fields, files } = await readForm(request);
        checkCsrf(request, session, fields);

        if (pathname === '/admin/settings/email-backup') {
          const enable = fields.enabled === '1';
          try {
            if (enable && !mailer.configured) throw new HttpError(409, "Envoi d'e-mails non configuré sur le serveur.");
            await verifyCode(session, ip, fields.code, { action: enable ? 'email_activer' : 'email_desactiver' });
          } catch (error) {
            if (!(error instanceof HttpError)) throw error;
            return send(response, error.status, views.securityPage({ session, account: accountOf(session), mailerConfigured: mailer.configured, error: error.message }));
          }
          await state.update(session.email, item => { item.emailBackup = { enabled: enable }; item.emailCode = null; });
          audit.log(enable ? 'email_secours_active' : 'email_secours_desactive', { email: by, ip });
          return redirect(response, `/admin/securite?ok=${enable ? 'email-active' : 'email-desactive'}`);
        }

        if (pathname === '/admin/releases/rollback') {
          try {
            await verifyCode(session, ip, fields.code, { action: 'retour_arriere' });
            await publisher.rollback({ by });
          } catch (error) {
            if (!(error instanceof HttpError || error instanceof PublishError)) throw error;
            return renderDashboard(response, session, { error: error.message, status: error.status ?? 409 });
          }
          return redirect(response, '/admin/?ok=retour');
        }

        if (pathname === '/admin/posts') {
          const slug = String(fields.slug ?? '').trim();
          const input = postInput(fields, files);
          try {
            store.checkSlug(slug);
            if (files.cover_file) input.cover = await store.saveCover(slug, files.cover_file.content);
            await store.create(slug, input);
          } catch (error) {
            if (!(error instanceof PostError)) throw error;
            return send(response, error.status, views.postForm({ session, isNew: true, slug, input, coverUrl: coverUrl(input.cover), error: error.message, ...relatedChoices() }));
          }
          audit.log('brouillon_cree', { email: by, ip, slug });
          return redirect(response, `/admin/posts/${slug}?ok=cree`);
        }

        const action = pathname.match(/^\/admin\/posts\/([a-z0-9-]+)(?:\/(publish|unpublish|delete))?$/);
        if (action) {
          const [, slug, verb] = action;
          try {
            if (!verb) {
              const input = postInput(fields, files);
              try {
                if (files.cover_file) input.cover = await store.saveCover(slug, files.cover_file.content);
                await store.save(slug, input);
              } catch (error) {
                if (!(error instanceof PostError) || error.status === 404) throw error;
                return renderPost(response, session, slug, { input, error: error.message, status: error.status });
              }
              audit.log('brouillon_enregistre', { email: by, ip, slug });
              return redirect(response, `/admin/posts/${slug}?ok=enregistre`);
            }
            if (verb === 'delete') {
              const post = await store.get(slug);
              if (fields.confirm !== slug) return send(response, 422, views.deletePage({ session, slug, post, error: "L'adresse saisie ne correspond pas." }));
              try { await verifyCode(session, ip, fields.code, { action: `supprimer:${slug}` }); } catch (error) {
                if (!(error instanceof HttpError)) throw error;
                return send(response, error.status, views.deletePage({ session, slug, post, error: error.message }));
              }
              if (post.published) await changeAndDeploy(slug, () => store.remove(slug), { reason: 'suppression', by });
              else await store.remove(slug);
              audit.log('article_supprime', { email: by, ip, slug, wasPublished: Boolean(post.published) });
              return redirect(response, '/admin/?ok=supprime');
            }
            await verifyCode(session, ip, fields.code, { action: `${verb}:${slug}` });
            if (verb === 'publish') {
              await changeAndDeploy(slug, () => store.publish(slug), { reason: 'publication', by });
              audit.log('article_publie', { email: by, ip, slug });
              return redirect(response, `/admin/posts/${slug}?ok=publie`);
            }
            await changeAndDeploy(slug, () => store.unpublish(slug), { reason: 'depublication', by });
            audit.log('article_depublie', { email: by, ip, slug });
            return redirect(response, `/admin/posts/${slug}?ok=depublie`);
          } catch (error) {
            if (error instanceof PostError && error.status === 404) throw new HttpError(404, error.message);
            // Jamais d'« Erreur interne » opaque : la cause est affichée sur la page de l'article et journalisée.
            const known = error instanceof HttpError || error instanceof PostError || error instanceof PublishError || error.status;
            const label = { publish: 'La publication', unpublish: 'La dépublication', delete: 'La suppression' }[verb] ?? "L'enregistrement";
            const message = error instanceof PublishError || !known ? `${label} a échoué, le site en ligne n'a pas changé. Cause : ${error instanceof PublishError ? error.message : describeError(error)}` : error.message;
            if (!(error instanceof HttpError)) {
              audit.log('publication_echec', { email: by, ip, slug, verb: verb ?? 'enregistrer', error: message.slice(0, 500) });
              if (!known) console.error(error);
            }
            return renderPost(response, session, slug, { error: message, status: error.status ?? (known ? 409 : 500) });
          }
        }
      }

      const edit = pathname.match(/^\/admin\/posts\/([a-z0-9-]+)(\/delete)?$/);
      if (edit && method === 'GET') {
        try {
          if (edit[2]) return send(response, 200, views.deletePage({ session, slug: edit[1], post: await store.get(edit[1]) }));
          return await renderPost(response, session, edit[1], { notice });
        } catch (error) { if (error instanceof PostError) throw new HttpError(error.status, error.message); throw error; }
      }
      throw new HttpError(404, 'Page introuvable.');
    } catch (error) {
      const status = error instanceof HttpError ? error.status : error.status ?? 500;
      // Toute session (y compris l'étape du code 2FA) appartient à une adresse Google autorisée et vérifiée.
      const authenticated = Boolean(session);
      if (!(error instanceof HttpError)) { console.error(error); audit.log('erreur', { ip, path: pathname, error: describeError(error).slice(0, 500) }); }
      if (response.headersSent) return response.end();
      // Personne connectée : la cause exacte (droits, disque…) ; visiteur : message neutre, détail dans le journal.
      const message = error instanceof HttpError ? error.message : authenticated ? `Erreur : ${describeError(error)}` : 'Erreur interne : voir le journal du service.';
      return send(response, status, views.page({ title: 'Erreur', session: session?.stage === 'full' ? session : null, error: message, body: views.html`<p><a href="/admin/">Retour</a></p>` }));
    }
  };
}
