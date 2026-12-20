// Configuration du service d'admin : uniquement par variables d'environnement.
// En production, fichier /etc/xaviertrouche-admin.env (root:xt-blog, 640), jamais dans le dépôt.
// Voir deploy/admin.env.example pour la liste commentée.
import path from 'node:path';

const list = value => (value ?? '').split(',').map(item => item.trim().toLowerCase()).filter(Boolean);

export class ConfigError extends Error {}

/**
 * @param {Record<string, string | undefined>} env
 * @param {{ auth?: boolean }} options auth=false pour les commandes en ligne (déploiement, sauvegarde) qui n'ont pas besoin des secrets.
 */
export function loadConfig(env = process.env, { auth = true } = {}) {
  const siteDir = path.resolve(env.ADMIN_SITE_DIR || process.cwd());
  const dataDir = path.resolve(env.ADMIN_DATA_DIR || '/var/lib/xaviertrouche-blog');
  const releasesDir = path.resolve(env.ADMIN_RELEASES_DIR || path.join(siteDir, 'releases'));
  const config = {
    host: env.ADMIN_HOST || '127.0.0.1',
    port: Number(env.ADMIN_PORT || 8787),
    publicOrigin: (env.ADMIN_PUBLIC_ORIGIN || 'https://xaviertrouche.fr').replace(/\/+$/, ''),
    // Adresse du client derrière nginx : en-tête X-Real-IP posé par le proxy local uniquement.
    trustProxy: env.ADMIN_TRUST_PROXY !== '0',
    cookieSecure: env.ADMIN_COOKIE_SECURE !== '0',
    allowedEmails: list(env.ADMIN_ALLOWED_EMAILS),
    siteDir,
    dataDir,
    postsDir: path.join(dataDir, 'posts'),
    stateFile: path.join(dataDir, 'state.json'),
    auditFile: path.join(dataDir, 'audit.log'),
    backupsDir: path.resolve(env.ADMIN_BACKUP_DIR || path.join(dataDir, 'backups')),
    releasesDir,
    currentLink: path.resolve(env.ADMIN_CURRENT_LINK || path.join(siteDir, 'current')),
    keepReleases: Number(env.ADMIN_KEEP_RELEASES || 5),
    indexNow: env.ADMIN_INDEXNOW === '1',
    google: {
      clientId: env.GOOGLE_CLIENT_ID || '',
      clientSecret: env.GOOGLE_CLIENT_SECRET || '',
      authUrl: env.GOOGLE_AUTH_URL || 'https://accounts.google.com/o/oauth2/v2/auth',
      tokenUrl: env.GOOGLE_TOKEN_URL || 'https://oauth2.googleapis.com/token',
      jwksUrl: env.GOOGLE_JWKS_URL || 'https://www.googleapis.com/oauth2/v3/certs',
      issuers: list(env.GOOGLE_ISSUERS || 'https://accounts.google.com,accounts.google.com'),
    },
    encryptionKey: env.ADMIN_ENCRYPTION_KEY ? Buffer.from(env.ADMIN_ENCRYPTION_KEY, 'base64') : null,
    // Code de secours par e-mail (Resend). Sans clé, l'option ne peut pas être activée.
    // Expéditeur de test par défaut (onboarding@resend.dev) : n'envoie qu'à l'adresse du compte Resend.
    resend: {
      apiKey: env.RESEND_API_KEY || '',
      from: env.RESEND_FROM || 'Admin xaviertrouche.fr <onboarding@resend.dev>',
      url: env.RESEND_API_URL || 'https://api.resend.com/emails',
    },
  };
  config.redirectUri = `${config.publicOrigin}/admin/auth/google/callback`;
  config.resend.configured = Boolean(config.resend.apiKey && config.resend.from);
  if (auth) {
    const missing = [];
    if (!config.allowedEmails.length) missing.push('ADMIN_ALLOWED_EMAILS');
    if (!config.google.clientId) missing.push('GOOGLE_CLIENT_ID');
    if (!config.google.clientSecret) missing.push('GOOGLE_CLIENT_SECRET');
    if (config.encryptionKey?.length !== 32) missing.push('ADMIN_ENCRYPTION_KEY (32 octets en base64)');
    if (missing.length) throw new ConfigError(`Configuration incomplète : ${missing.join(', ')}`);
  }
  return config;
}
