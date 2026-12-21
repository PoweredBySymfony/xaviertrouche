// Connexion Google (OpenID Connect, flux « code » avec PKCE, state et nonce).
// N'importe quel compte Google peut s'authentifier chez Google : l'autorisation se joue ici,
// après vérification du jeton d'identité, contre la liste blanche ADMIN_ALLOWED_EMAILS.
import { createRemoteJWKSet, jwtVerify } from 'jose';
import { createHash } from 'node:crypto';
import { randomToken } from './security.mjs';

export class AuthRefused extends Error {
  constructor(reason) { super(reason); this.reason = reason; }
}

export function createGoogle(config, { fetchImpl = fetch } = {}) {
  const { google } = config;
  const jwks = createRemoteJWKSet(new URL(google.jwksUrl));
  return {
    /** Début du flux : paramètres à garder côté serveur et URL de redirection vers Google. */
    start() {
      const flow = { state: randomToken(), nonce: randomToken(), verifier: randomToken(48) };
      const challenge = createHash('sha256').update(flow.verifier).digest('base64url');
      const url = new URL(google.authUrl);
      url.search = new URLSearchParams({
        client_id: google.clientId,
        redirect_uri: config.redirectUri,
        response_type: 'code',
        scope: 'openid email',
        state: flow.state,
        nonce: flow.nonce,
        code_challenge: challenge,
        code_challenge_method: 'S256',
        prompt: 'select_account',
      }).toString();
      return { flow, url: url.toString() };
    },
    /**
     * Retour de Google : échange du code (serveur à serveur), vérification complète du jeton
     * d'identité, puis contrôle de la liste blanche. Renvoie { email, sub } ou lève AuthRefused.
     */
    async finish({ code, flow }) {
      if (!code) throw new AuthRefused('code absent');
      const response = await fetchImpl(google.tokenUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ code, client_id: google.clientId, client_secret: google.clientSecret, redirect_uri: config.redirectUri, grant_type: 'authorization_code', code_verifier: flow.verifier }),
        signal: AbortSignal.timeout(10_000),
      });
      if (!response.ok) throw new AuthRefused(`échange du code refusé (HTTP ${response.status})`);
      const { id_token: idToken } = await response.json();
      if (!idToken) throw new AuthRefused('jeton d\'identité absent');
      let payload;
      try {
        // Signature (clés publiques Google), émetteur, audience = client du site, expiration.
        ({ payload } = await jwtVerify(idToken, jwks, { issuer: google.issuers, audience: google.clientId, algorithms: ['RS256'], clockTolerance: 30 }));
      } catch (error) { throw new AuthRefused(`jeton invalide (${error.code ?? error.message})`); }
      if (payload.nonce !== flow.nonce) throw new AuthRefused('nonce invalide');
      if (typeof payload.sub !== 'string' || !payload.sub) throw new AuthRefused('identifiant absent');
      const email = String(payload.email ?? '').toLowerCase();
      if (!email || payload.email_verified !== true) throw new AuthRefused('e-mail non vérifié');
      if (!config.allowedEmails.includes(email)) throw new AuthRefused('adresse non autorisée');
      return { email, sub: payload.sub };
    },
  };
}

/** Envoi du code de secours par e-mail (API Resend). */
export function createMailer(config, { fetchImpl = fetch } = {}) {
  return {
    get configured() { return config.resend.configured; },
    async sendCode(to, code) {
      if (!config.resend.configured) throw new Error('Resend non configuré');
      const response = await fetchImpl(config.resend.url, {
        method: 'POST',
        headers: { Authorization: `Bearer ${config.resend.apiKey}`, 'Content-Type': 'application/json', 'User-Agent': 'xaviertrouche-admin' },
        body: JSON.stringify({
          from: config.resend.from,
          to: [to],
          subject: 'Code de secours — admin xaviertrouche.fr',
          text: `Code de secours pour l'admin du blog : ${code}\n\nValable 10 minutes, utilisable une seule fois.\nSi vous n'avez pas demandé ce code, quelqu'un connaît le mot de passe de votre compte Google : changez-le.`,
        }),
        signal: AbortSignal.timeout(10_000),
      });
      // Message d'erreur de Resend (ex. expéditeur ou domaine non validé) gardé pour le journal.
      if (!response.ok) throw new Error(`Resend : HTTP ${response.status} ${(await response.text().catch(() => '')).slice(0, 200)}`);
    },
  };
}
