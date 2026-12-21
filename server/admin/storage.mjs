// Stockage du service : fichiers protégés hors dépôt, dans ADMIN_DATA_DIR (droits 700/600).
// - state.json : comptes (sub Google, secret TOTP chiffré, codes de récupération hachés, réglages).
// - audit.log : journal JSONL des connexions, refus, actions sensibles et publications.
// Les sessions restent en mémoire (voir sessions.mjs) : aucun jeton de session n'est écrit sur disque.
import { appendFile, chmod, mkdir, open, readFile, rename } from 'node:fs/promises';
import path from 'node:path';

export async function ensureDataDir(dataDir) {
  await mkdir(dataDir, { recursive: true, mode: 0o700 });
  await chmod(dataDir, 0o700).catch(() => {});
}

/** Écriture atomique : fichier temporaire synchronisé sur disque puis renommé. */
export async function writeFileAtomic(file, content, mode = 0o600) {
  await mkdir(path.dirname(file), { recursive: true });
  const temporary = `${file}.${process.pid}.${Date.now()}.tmp`;
  const handle = await open(temporary, 'w', mode);
  try { await handle.writeFile(content); await handle.sync(); } finally { await handle.close(); }
  await rename(temporary, file);
}

const emptyAccount = () => ({ sub: null, totp: null, recovery: [], emailBackup: { enabled: false }, emailCode: null });

export async function createStateStore(file) {
  let state = { version: 1, accounts: {} };
  try { state = JSON.parse(await readFile(file, 'utf8')); } catch (error) { if (error.code !== 'ENOENT') throw error; }
  let queue = Promise.resolve();
  const save = () => (queue = queue.then(() => writeFileAtomic(file, JSON.stringify(state, null, 2) + '\n')));
  return {
    /** Compte d'une adresse autorisée (créé vide au besoin, non enregistré tant qu'il n'est pas modifié). */
    account(email) { return state.accounts[email] ?? emptyAccount(); },
    async update(email, change) {
      const account = state.accounts[email] ?? emptyAccount();
      change(account);
      state.accounts[email] = account;
      await save();
      return account;
    },
    flush: () => queue,
  };
}

export function createAudit(file) {
  let queue = Promise.resolve();
  return {
    log(event, detail = {}) {
      const line = JSON.stringify({ ts: new Date().toISOString(), event, ...detail }) + '\n';
      queue = queue.then(() => appendFile(file, line, { mode: 0o600 })).catch(error => console.error('Journal :', error.message));
      return queue;
    },
    async tail(count = 50) {
      await queue;
      const text = await readFile(file, 'utf8').catch(() => '');
      return text.trim().split('\n').filter(Boolean).slice(-count).reverse().map(line => { try { return JSON.parse(line); } catch { return { event: 'illisible' }; } });
    },
  };
}
