// Sessions de l'admin.
// - Durées : une séance de travail normale passe sans reconnexion (8 h d'inactivité tolérée, 24 h au
//   plus). Publier, dépublier, supprimer… exigent de toute façon un code Authenticator du moment.
// - Persistance : les sessions complètes sont gardées dans ADMIN_DATA_DIR/sessions.json (600), sous
//   forme d'empreinte SHA-256 du jeton : un redémarrage du service ne déconnecte plus. Le jeton
//   lui-même n'est jamais écrit sur disque. Au chargement, les sessions expirées et celles d'une
//   adresse retirée de ADMIN_ALLOWED_EMAILS sont supprimées.
// - Les étapes intermédiaires (code 2FA à saisir, enrôlement en cours avec son secret) restent en mémoire.
import { readFileSync } from 'node:fs';
import { writeFileAtomic } from './storage.mjs';
import { randomToken, sha256 } from './security.mjs';

export const SESSION_ABSOLUTE_MS = 24 * 60 * 60 * 1000; // 24 h au plus
export const SESSION_IDLE_MS = 8 * 60 * 60 * 1000; // 8 h sans activité
export const PENDING_MS = 10 * 60 * 1000; // étape 2FA : 10 min pour saisir le code
const PERSIST_EVERY_MS = 5 * 60 * 1000; // activité enregistrée au plus toutes les 5 min

const PERSISTED_FIELDS = ['id', 'email', 'stage', 'csrf', 'created', 'lastSeen'];

export function createSessions({ now = () => Date.now(), file = null, allowedEmails = null, onError = () => {} } = {}) {
  // Clé : empreinte du jeton, pour ne garder aucun jeton exploitable tel quel.
  const sessions = new Map();
  const expired = session => {
    const t = now();
    if (session.stage !== 'full') return t - session.created > PENDING_MS;
    return t - session.created > SESSION_ABSOLUTE_MS || t - session.lastSeen > SESSION_IDLE_MS;
  };

  if (file) {
    let saved = [];
    try { saved = JSON.parse(readFileSync(file, 'utf8')).sessions ?? []; } catch (error) { if (error.code !== 'ENOENT') onError(error); }
    for (const item of saved) {
      const session = Object.fromEntries(PERSISTED_FIELDS.map(key => [key, item[key]]));
      if (session.stage !== 'full' || !session.id || expired(session)) continue;
      if (allowedEmails && !allowedEmails.includes(session.email)) continue;
      sessions.set(session.id, session);
    }
  }

  // Écritures en file, sans blocage définitif si l'une échoue (erreur signalée, la suivante réessaie).
  let queue = Promise.resolve();
  let lastPersist = 0;
  const persist = () => {
    if (!file) return Promise.resolve();
    lastPersist = now();
    const content = JSON.stringify({ sessions: [...sessions.values()].filter(session => session.stage === 'full').map(session => Object.fromEntries(PERSISTED_FIELDS.map(key => [key, session[key]]))) }) + '\n';
    queue = queue.then(() => writeFileAtomic(file, content)).catch(onError);
    return queue;
  };

  const api = {
    create(data) {
      const token = randomToken();
      const session = { ...data, id: sha256(token), csrf: randomToken(24), created: now(), lastSeen: now() };
      sessions.set(session.id, session);
      if (session.stage === 'full') persist();
      return { token, session };
    },
    get(token) {
      if (!token) return null;
      const session = sessions.get(sha256(token));
      if (!session) return null;
      if (expired(session)) { sessions.delete(session.id); persist(); return null; }
      session.lastSeen = now();
      if (session.stage === 'full' && now() - lastPersist > PERSIST_EVERY_MS) persist();
      return session;
    },
    destroy(session) { if (session && sessions.delete(session.id)) persist(); },
    /** Nouvelle session (nouveau jeton) à chaque changement de niveau : pas de fixation de session. */
    rotate(session, changes) {
      sessions.delete(session.id);
      const { id, csrf, created, lastSeen, ...data } = session;
      const next = api.create({ ...data, ...changes });
      persist();
      return next;
    },
    destroyAll(email) { for (const [id, session] of sessions) if (!email || session.email === email) sessions.delete(id); persist(); },
    sweep() { let changed = false; for (const [id, session] of sessions) if (expired(session)) { sessions.delete(id); changed = true; } if (changed) persist(); },
    flush: () => queue,
    get size() { return sessions.size; },
  };
  return api;
}

/** Limitation de débit à fenêtre glissante, en mémoire. */
export function createLimiter({ now = () => Date.now() } = {}) {
  const hits = new Map();
  return {
    /** Enregistre un essai ; renvoie false si la limite est dépassée sur la fenêtre. */
    hit(key, limit, windowMs) {
      const t = now();
      const recent = (hits.get(key) ?? []).filter(time => t - time < windowMs);
      recent.push(t);
      hits.set(key, recent);
      return recent.length <= limit;
    },
    blocked(key, limit, windowMs) {
      const t = now();
      return (hits.get(key) ?? []).filter(time => t - time < windowMs).length >= limit;
    },
    reset(key) { hits.delete(key); },
    sweep(maxWindowMs = 24 * 60 * 60 * 1000) {
      const t = now();
      for (const [key, times] of hits) { const recent = times.filter(time => t - time < maxWindowMs); if (recent.length) hits.set(key, recent); else hits.delete(key); }
    },
  };
}
