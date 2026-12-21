// Mise en ligne sans coupure : chaque publication construit une version complète du site dans
// releases/<id>/, la vérifie (tests SEO et brouillons absents), puis bascule le lien « current »
// (racine nginx) d'un seul coup. En cas d'échec, le site en ligne ne change pas.
import { execFile, spawn } from 'node:child_process';
import { mkdir, open, readdir, readFile, readlink, rename, rm, symlink, unlink } from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';

const run = promisify(execFile);
const RELEASE = /^\d{8}-\d{6}-\d{3}$/;

export class PublishError extends Error {}

export function createPublisher(config, { audit = { log() {} }, logger = console } = {}) {
  const { siteDir, releasesDir, currentLink, postsDir } = config;
  let queue = Promise.resolve();
  const serialize = task => { const next = queue.then(task, task); queue = next.catch(() => {}); return next; };

  /** Verrou de fichier : un déploiement manuel (npm run deploy) et le service ne construisent jamais en même temps. */
  async function withLock(task) {
    await mkdir(releasesDir, { recursive: true });
    const lockFile = path.join(releasesDir, '.deploy.lock');
    let handle;
    try { handle = await open(lockFile, 'wx'); } catch (error) {
      if (error.code !== 'EEXIST') throw error;
      const pid = Number(await readFile(lockFile, 'utf8').catch(() => ''));
      let alive = false;
      try { if (pid) { process.kill(pid, 0); alive = true; } } catch { alive = false; }
      if (alive) throw new PublishError('Une mise en ligne est déjà en cours, réessayer dans une minute.');
      await rm(lockFile, { force: true });
      handle = await open(lockFile, 'wx');
    }
    try { await handle.writeFile(String(process.pid)); await handle.close(); return await task(); } finally { await rm(lockFile, { force: true }); }
  }

  const releaseId = (date = new Date()) => date.toISOString().replace(/[-:]/g, '').replace('T', '-').replace(/\.(\d{3})Z$/, '-$1');

  async function current() {
    try { return path.basename(await readlink(currentLink)); } catch { return null; }
  }

  async function list() {
    const names = (await readdir(releasesDir).catch(() => [])).filter(name => RELEASE.test(name)).sort().reverse();
    const active = await current();
    return names.map(name => ({ id: name, current: name === active }));
  }

  async function activate(id) {
    const target = path.join(releasesDir, id);
    const temporary = `${currentLink}.${process.pid}.tmp`;
    await unlink(temporary).catch(() => {});
    await symlink(target, temporary);
    await rename(temporary, currentLink); // rename(2) : bascule atomique du lien
  }

  async function prune() {
    const releases = await list();
    const keep = new Set(releases.slice(0, Math.max(2, config.keepReleases)).map(item => item.id));
    for (const item of releases) if (!keep.has(item.id) && !item.current) await rm(path.join(releasesDir, item.id), { recursive: true, force: true });
  }

  async function step(args, env) {
    try {
      return await run(process.execPath, args, { cwd: siteDir, env, timeout: 300_000, maxBuffer: 20 * 1024 * 1024 });
    } catch (error) {
      // Sans la pile d'appels : la cause (règle non respectée, test en échec) reste lisible dans l'admin.
      const output = `${error.stdout ?? ''}\n${error.stderr ?? ''}`.split('\n').filter(line => line.trim() && !/^\s+at /.test(line) && !/^Node\.js v/.test(line)).slice(-12).join('\n');
      throw new PublishError(`Échec de « ${path.basename(args[0])} » :\n${output || error.message}`);
    }
  }

  /** Construit, vérifie et met en ligne une nouvelle version. */
  function deploy({ reason = 'deploiement', by = null } = {}) {
    return serialize(() => withLock(async () => {
      const id = releaseId();
      const out = path.join(releasesDir, id);
      // Même environnement que « npm run build ». Le service a chargé Vite (NODE_ENV=development dans
      // son processus) : sans correction, le build inclurait le code réservé au développement.
      const { NODE_ENV, ...inherited } = process.env;
      const env = { ...inherited, BLOG_DIR: postsDir, OUT_DIR: out };
      const started = Date.now();
      try {
        await step([path.join(siteDir, 'node_modules/vite/bin/vite.js'), 'build', '--outDir', out, '--emptyOutDir', '--logLevel', 'warn'], { ...env, NODE_ENV: 'production' });
        await step([path.join(siteDir, 'scripts/prerender.mjs')], env);
        await step([path.join(siteDir, 'scripts/test-seo.mjs')], env);
      } catch (error) {
        await rm(out, { recursive: true, force: true });
        audit.log('mise_en_ligne_echec', { reason, by, error: error.message.slice(0, 500) });
        throw error;
      }
      await activate(id);
      await prune();
      audit.log('mise_en_ligne', { reason, by, release: id, ms: Date.now() - started });
      if (config.indexNow) notifyIndexNow(out);
      return { release: id };
    }));
  }

  /** Retour à la version précédente (sans reconstruire). */
  function rollback({ by = null } = {}) {
    return serialize(() => withLock(async () => {
      const releases = await list();
      const index = releases.findIndex(item => item.current);
      const previous = releases[index + 1];
      if (index < 0 || !previous) throw new PublishError('Aucune version précédente disponible.');
      await activate(previous.id);
      audit.log('retour_arriere', { by, from: releases[index].id, to: previous.id });
      return { release: previous.id };
    }));
  }

  /** IndexNow après une mise en ligne : en arrière-plan, sans bloquer la publication. */
  function notifyIndexNow(out) {
    const child = spawn(process.execPath, [path.join(siteDir, 'scripts/indexnow.mjs'), '--send'], { cwd: siteDir, env: { ...process.env, OUT_DIR: out }, stdio: ['ignore', 'pipe', 'pipe'] });
    let output = '';
    child.stdout.on('data', chunk => { output += chunk; });
    child.stderr.on('data', chunk => { output += chunk; });
    child.on('close', code => { audit.log('indexnow', { code, output: output.trim().slice(-300) }); if (code) logger.warn?.(`IndexNow : ${output.trim()}`); });
  }

  return { deploy, rollback, list, current };
}
