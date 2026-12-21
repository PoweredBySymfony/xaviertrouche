// Assemblage des briques du service (partagé par le serveur, la CLI et les tests).
import { mkdir } from 'node:fs/promises';
import { createSsrServer } from '../../scripts/vite-ssr.mjs';
import { createAdminApp } from './app.mjs';
import { createGoogle, createMailer } from './google.mjs';
import { createPostStore } from './posts.mjs';
import { createPublisher } from './publisher.mjs';
import { createLimiter, createSessions } from './sessions.mjs';
import { checkInstallation } from './preflight.mjs';
import { describeError } from './errors.mjs';
import path from 'node:path';
import { createAudit, createStateStore, ensureDataDir } from './storage.mjs';

/** Charge src/lib/blogFormat.ts (TypeScript, alias @/) une fois, puis ferme Vite : mêmes règles que le build. */
export async function loadFormat(siteDir) {
  const previous = process.cwd();
  process.chdir(siteDir);
  const vite = await createSsrServer();
  try { return await vite.ssrLoadModule('/src/lib/blogFormat.ts'); } finally { await vite.close(); process.chdir(previous); }
}

export async function createContext(config, { format, fetchImpl, clock } = {}) {
  await ensureDataDir(config.dataDir);
  await mkdir(config.postsDir, { recursive: true, mode: 0o750 });
  const audit = createAudit(config.auditFile);
  const state = await createStateStore(config.stateFile);
  format ??= await loadFormat(config.siteDir);
  const store = createPostStore({ dir: config.postsDir, format });
  const publisher = createPublisher(config, { audit });
  const sessions = createSessions({
    ...(clock ? { now: clock } : {}),
    file: path.join(config.dataDir, 'sessions.json'),
    allowedEmails: config.allowedEmails,
    onError: error => { console.error(`Sessions : ${describeError(error)}`); audit.log('sessions_ecriture_echec', { error: describeError(error) }); },
  });
  const limiter = createLimiter();
  const google = createGoogle(config, fetchImpl ? { fetchImpl } : {});
  const mailer = createMailer(config, fetchImpl ? { fetchImpl } : {});
  const handler = createAdminApp({ config, google, mailer, state, audit, sessions, limiter, store, publisher, format, ...(clock ? { clock } : {}), checkInstallation: () => checkInstallation(config) });
  return { audit, state, store, publisher, sessions, limiter, handler, format };
}
