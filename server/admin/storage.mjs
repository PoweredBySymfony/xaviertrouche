// Stockage du service : fichiers protégés hors dépôt, dans ADMIN_DATA_DIR (droits 700/600).
// - state.json : comptes (sub Google, secret TOTP chiffré, codes de récupération hachés, réglages).
// - audit.log : journal JSONL des connexions, refus, actions sensibles et publications.
// Les sessions complètes sont gardées dans sessions.json (empreinte du jeton seulement, voir sessions.mjs).
import { appendFile, chmod, mkdir, open, readFile, rename, rm } from 'node:fs/promises';
import path from 'node:path';
import { StorageError } from './errors.mjs';

export async function ensureDataDir(dataDir) {
  await mkdir(dataDir, { recursive: true, mode: 0o700 });
  await chmod(dataDir, 0o700).catch(() => {});
}

/** Écriture atomique : fichier temporaire synchronisé sur disque puis renommé. */
export async function writeFileAtomic(file, content, mode = 0o600) {
  await mkdir(path.dirname(file), { recursive: true });
  const temporary = `${file}.${process.pid}.${Date.now()}.tmp`;
  const handle = await open(temporary, 'w', mode);
  try {
    try { await handle.writeFile(content); await handle.sync(); } finally { await handle.close(); }
    await rename(temporary, file);
  } catch (error) { await rm(temporary, { force: true }).catch(() => {}); throw error; }
}

const emptyAccount = () => ({ sub: null, totp: null, recovery: [], emailBackup: { enabled: false }, emailCode: null });

export async function createStateStore(file) {
  let state = { version: 1, accounts: {} };
  try { state = JSON.parse(await readFile(file, 'utf8')); } catch (error) {
    if (error.code !== 'ENOENT') throw new StorageError(`l'état de l'admin (${file})`, error, 'lire');
  }
  // Une écriture à la fois. Une écriture en échec ne bloque pas les suivantes (file non « collante »).
  let queue = Promise.resolve();
  const transaction = (email, change) => {
    const run = async () => {
      const next = structuredClone(state);
      const account = next.accounts[email] ?? emptyAccount();
      const result = change(account);
      if (result === null || result === undefined || result === false) return null;
      next.accounts[email] = account;
      try { await writeFileAtomic(file, JSON.stringify(next, null, 2) + '\n'); } catch (error) { throw new StorageError(`l'état de l'admin (${file})`, error); }
      state = next;
      return result;
    };
    const result = queue.then(run);
    queue = result.catch(() => {});
    return result;
  };
  return {
    /** Compte d'une adresse autorisée (créé vide au besoin, non enregistré tant qu'il n'est pas modifié). */
    account(email) { return state.accounts[email] ?? emptyAccount(); },
    /**
     * Modification transactionnelle : appliquée à une copie, écrite sur disque, puis seulement
     * reprise en mémoire. Si l'écriture échoue, rien ne change (ni en mémoire ni sur disque) et
     * l'erreur indique la cause (droits, disque plein…).
     */
    update(email, change) { return transaction(email, account => { change(account); return account; }); },
    /**
     * Vérification et consommation d'un code dans la même file que les écritures : `attempt` lit l'état
     * le plus récent, et renvoie un résultat (code accepté, modifications à enregistrer) ou null (rien
     * n'est écrit). Deux requêtes simultanées avec le même code ne peuvent donc pas l'utiliser toutes les deux.
     */
    consume(email, attempt) { return transaction(email, attempt); },
    flush: () => queue,
  };
}

export function createAudit(file) {
  let queue = Promise.resolve();
  let lastError = null;
  return {
    log(event, detail = {}) {
      const line = JSON.stringify({ ts: new Date().toISOString(), event, ...detail }) + '\n';
      queue = queue.then(() => appendFile(file, line, { mode: 0o600 })).then(() => { lastError = null; }, error => {
        lastError = error;
        console.error(`Journal (${file}) : ${error.message}`);
      });
      return queue;
    },
    /** Dernière erreur d'écriture du journal (null si la dernière écriture a réussi). */
    get lastError() { return lastError; },
    async tail(count = 50) {
      await queue;
      const text = await readFile(file, 'utf8').catch(() => '');
      return text.trim().split('\n').filter(Boolean).slice(-count).reverse().map(line => { try { return JSON.parse(line); } catch { return { event: 'illisible' }; } });
    },
  };
}
