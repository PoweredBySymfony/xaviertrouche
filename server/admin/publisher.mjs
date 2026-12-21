// Mise en ligne sans coupure : chaque publication construit une version complète du site dans
// releases/<id>/, la vérifie (tests SEO et brouillons absents), puis bascule le lien « current »
// (racine nginx) d'un seul coup. En cas d'échec, le site en ligne ne change pas.
// Avant toute bascule (publication comme retour arrière), la version est remise en 755/644 et
// contrôlée comme la verrait nginx : jamais de « current » illisible (404 du 21 décembre 2026).
// Après la bascule, IndexNow n'est envoyé qu'une fois le site vérifié en ligne (accueil et clé).
import { execFile } from 'node:child_process';
import { lstat, mkdir, open, readdir, readFile, readlink, rename, rm, symlink, unlink } from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';
import { describeError } from './errors.mjs';
import { makePublicTree, makeTraversable, publicReadProblems } from './permissions.mjs';
import { submitIndexNow } from '../../scripts/indexnow.mjs';

const run = promisify(execFile);
const RELEASE = /^\d{8}-\d{6}-\d{3}$/;

export class PublishError extends Error {}

/** Exécute une opération sur les fichiers ; toute erreur devient une PublishError explicite. */
async function fsStep(what, operation) {
  try { return await operation(); } catch (error) {
    if (error instanceof PublishError) throw error;
    throw new PublishError(`${what} : ${describeError(error)}`);
  }
}

export function createPublisher(config, { audit = { log() {} }, logger = console, indexNow = submitIndexNow } = {}) {
  const { siteDir, releasesDir, currentLink, postsDir } = config;
  let queue = Promise.resolve();
  const serialize = task => { const next = queue.then(task, task); queue = next.catch(() => {}); return next; };

  /** Verrou de fichier : un déploiement manuel (npm run deploy) et le service ne construisent jamais en même temps. */
  async function withLock(task) {
    const lockFile = path.join(releasesDir, '.deploy.lock');
    const handle = await fsStep('Verrou de mise en ligne impossible', async () => {
      await mkdir(releasesDir, { recursive: true });
      try { return await open(lockFile, 'wx'); } catch (error) {
        if (error.code !== 'EEXIST') throw error;
        const pid = Number(await readFile(lockFile, 'utf8').catch(() => ''));
        let alive = false;
        try { if (pid) { process.kill(pid, 0); alive = true; } } catch (probe) { alive = probe.code === 'EPERM'; }
        if (alive) throw new PublishError('Une mise en ligne est déjà en cours, réessayer dans une minute.');
        await rm(lockFile, { force: true });
        return await open(lockFile, 'wx');
      }
    });
    try {
      await fsStep('Verrou de mise en ligne impossible', async () => { await handle.writeFile(String(process.pid)); await handle.close(); });
      return await task();
    } finally { await rm(lockFile, { force: true }).catch(error => logger.warn?.(`Verrou non supprimé : ${describeError(error)}`)); }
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

  /** Droits 755/644 sur la version, puis contrôle « autre utilisateur » : la bascule est refusée si nginx ne pouvait pas lire. */
  async function makeReadable(id) {
    const target = path.join(releasesDir, id);
    await fsStep('Droits de lecture de la version impossibles à poser', async () => {
      await makeTraversable(releasesDir);
      await makePublicTree(target);
    });
    const problems = await publicReadProblems(path.join(target, 'index.html'), { tree: target });
    if (problems.length) throw new PublishError(`Version ${id} illisible pour nginx, bascule annulée : ${problems.join(' ; ')}. Rendre ces dossiers traversables (chmod o+x) puis relancer.`);
  }

  async function activate(id) {
    const target = path.join(releasesDir, id);
    await makeReadable(id);
    const temporary = `${currentLink}.${process.pid}.tmp`;
    // « current » doit être un lien symbolique (ou absent) : un vrai dossier créé à la main bloquerait la bascule.
    const existing = await lstat(currentLink).catch(() => null);
    if (existing && !existing.isSymbolicLink()) throw new PublishError(`Bascule impossible : ${currentLink} est un vrai ${existing.isDirectory() ? 'dossier' : 'fichier'}, pas un lien symbolique. Le renommer (ex. ${currentLink}.ancien), puis relancer « npm run deploy ».`);
    await fsStep(`Bascule de ${currentLink} impossible`, async () => {
      await unlink(temporary).catch(() => {});
      await symlink(target, temporary);
      await rename(temporary, currentLink); // rename(2) : bascule atomique du lien
    });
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
      // Seule la cause reste (règle non respectée, test en échec, fichier inaccessible) : sans pile d'appels
      // ni lignes internes de Node, pour un message lisible dans l'admin.
      const lines = `${error.stdout ?? ''}\n${error.stderr ?? ''}`.split('\n').filter(line => line.trim()
        && !/^\s+at /.test(line) && !/^Node\.js v/.test(line) && !/^node:internal|triggerUncaughtException|^\s*\^\s*$|^\s*[{}]\s*$/.test(line)
        && !/^\s+(?:generatedMessage|code|actual|expected|operator|diff|errno|syscall|path|cause):/.test(line));
      const errorLine = lines.find(line => /^(?:\[vite\].*)?[A-Za-z]*Error(?: \[[A-Z_]+\])?:/.test(line) || /Error when evaluating|error during build/i.test(line));
      const cause = errorLine ? lines.slice(lines.indexOf(errorLine), lines.indexOf(errorLine) + 3).join('\n').replace(/^AssertionError \[ERR_ASSERTION\]: /, '') : lines.slice(-8).join('\n');
      const label = { 'vite.js': 'construction du site', 'prerender.mjs': 'prérendu des pages', 'test-seo.mjs': 'vérification SEO de la nouvelle version' }[path.basename(args[0])] ?? path.basename(args[0]);
      throw new PublishError(`échec de la ${label} :\n${cause || error.message}`);
    }
  }

  /** Construit, vérifie et met en ligne une nouvelle version. */
  function deploy({ reason = 'deploiement', by = null } = {}) {
    return serialize(() => withLock(async () => {
      const id = releaseId();
      const out = path.join(releasesDir, id);
      // Même environnement que « npm run build ». Le service a chargé Vite (NODE_ENV=development dans
      // son processus) : sans correction, le build inclurait le code réservé au développement.
      // Cache de Vite dans releases/.cache (toujours accessible au service) et configuration chargée sans
      // fichier temporaire : aucune écriture dans node_modules n'est nécessaire pour publier.
      const { NODE_ENV, ...inherited } = process.env;
      const env = { ...inherited, BLOG_DIR: postsDir, OUT_DIR: out, VITE_CACHE_DIR: path.join(releasesDir, '.cache', 'vite') };
      const started = Date.now();
      try {
        await step([path.join(siteDir, 'node_modules/vite/bin/vite.js'), 'build', '--configLoader', 'runner', '--outDir', out, '--emptyOutDir', '--logLevel', 'warn'], { ...env, NODE_ENV: 'production' });
        await step([path.join(siteDir, 'scripts/prerender.mjs')], env);
        await step([path.join(siteDir, 'scripts/test-seo.mjs')], env);
      } catch (error) {
        await rm(out, { recursive: true, force: true }).catch(() => {});
        audit.log('mise_en_ligne_echec', { reason, by, error: error.message.slice(0, 500) });
        throw error;
      }
      try { await activate(id); } catch (error) {
        await rm(out, { recursive: true, force: true }).catch(() => {});
        audit.log('mise_en_ligne_echec', { reason, by, error: error.message.slice(0, 500) });
        throw error;
      }
      audit.log('mise_en_ligne', { reason, by, release: id, ms: Date.now() - started });
      // Le site est en ligne : le ménage et IndexNow ne doivent jamais faire échouer la publication.
      try { await prune(); } catch (error) { audit.log('mise_en_ligne_avertissement', { release: id, warning: `Anciennes versions non supprimées : ${describeError(error)}` }); }
      // IndexNow en arrière-plan : la publication n'attend pas la vérification publique.
      const indexNowRun = config.indexNow ? notifyIndexNow(out, id) : null;
      return { release: id, indexNow: indexNowRun };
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

  /**
   * IndexNow après une mise en ligne : attend que l'accueil et la clé répondent publiquement (plusieurs
   * essais), puis envoie. Jamais d'exception : le résultat va au journal ; « cli indexnow » pour retenter.
   */
  function notifyIndexNow(out, release) {
    return indexNow({ outDir: out, log: message => logger.info?.(`IndexNow : ${message}`) }).then(
      result => { audit.log('indexnow', { release, ...result }); if (!result.ok) logger.warn?.(`IndexNow non envoyé : ${result.error}`); return result; },
      error => { const result = { ok: false, error: describeError(error) }; audit.log('indexnow', { release, ...result }); logger.warn?.(`IndexNow : ${result.error}`); return result; });
  }

  return { deploy, rollback, list, current, notifyIndexNow: () => notifyIndexNow(currentLink, null) };
}
