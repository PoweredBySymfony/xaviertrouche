// Sessions en mémoire : un redémarrage du service déconnecte tout le monde (voulu : retirer
// une adresse autorisée puis redémarrer coupe immédiatement l'accès). Rien n'est écrit sur disque.
import { randomToken, sha256 } from './security.mjs';

export const SESSION_ABSOLUTE_MS = 8 * 60 * 60 * 1000; // 8 h au plus
export const SESSION_IDLE_MS = 60 * 60 * 1000; // 1 h sans activité
export const PENDING_MS = 10 * 60 * 1000; // étape 2FA : 10 min pour saisir le code

export function createSessions({ now = () => Date.now() } = {}) {
  // Clé : empreinte du jeton, pour ne garder en mémoire aucun jeton exploitable tel quel.
  const sessions = new Map();
  const expired = session => {
    const t = now();
    if (session.stage !== 'full') return t - session.created > PENDING_MS;
    return t - session.created > SESSION_ABSOLUTE_MS || t - session.lastSeen > SESSION_IDLE_MS;
  };
  return {
    create(data) {
      const token = randomToken();
      const session = { ...data, id: sha256(token), csrf: randomToken(24), created: now(), lastSeen: now() };
      sessions.set(session.id, session);
      return { token, session };
    },
    get(token) {
      if (!token) return null;
      const session = sessions.get(sha256(token));
      if (!session) return null;
      if (expired(session)) { sessions.delete(session.id); return null; }
      session.lastSeen = now();
      return session;
    },
    destroy(session) { if (session) sessions.delete(session.id); },
    /** Nouvelle session (nouveau jeton) à chaque changement de niveau : pas de fixation de session. */
    rotate(session, changes) {
      sessions.delete(session.id);
      const { id, csrf, created, lastSeen, ...data } = session;
      return this.create({ ...data, ...changes });
    },
    destroyAll(email) { for (const [id, session] of sessions) if (!email || session.email === email) sessions.delete(id); },
    sweep() { for (const [id, session] of sessions) if (expired(session)) sessions.delete(id); },
    get size() { return sessions.size; },
  };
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
