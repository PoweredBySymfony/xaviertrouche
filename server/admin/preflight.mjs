// Vérification de l'installation : tout ce que le service doit pouvoir lire ou écrire pour publier.
// Lancée au démarrage du service, affichée sur le tableau de bord, et disponible en ligne de commande
// (node server/admin/cli.mjs check) : une installation incomplète est signalée avant la première
// publication, avec le chemin et la cause, au lieu d'échouer au moment de publier.
import { execFile } from 'node:child_process';
import { constants } from 'node:fs';
import { access, lstat, mkdir, rm, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';
import { describeError } from './errors.mjs';
import { publicReadProblems } from './permissions.mjs';

const run = promisify(execFile);

async function writableDir(dir, problems, label) {
  try {
    await mkdir(dir, { recursive: true });
    const probe = path.join(dir, `.ecriture-${process.pid}-${Date.now()}`);
    await writeFile(probe, '');
    await rm(probe);
  } catch (error) { problems.push(`${label} : ${describeError(error)}`); }
}

async function readWritableFile(file, problems, label) {
  try { await access(file, constants.R_OK | constants.W_OK); } catch (error) {
    if (error.code !== 'ENOENT') problems.push(`${label} : ${describeError(error)}`);
  }
}

/** Renvoie la liste des problèmes (vide si l'installation est prête). */
export async function checkInstallation(config) {
  const problems = [];
  if (process.getuid?.() === 0) problems.push("Le service tourne en root : les fichiers créés appartiendront à root et le service normal (xt-blog) ne pourra plus les modifier. Lancer avec l'utilisateur xt-blog.");
  await writableDir(config.dataDir, problems, 'Dossier de données');
  for (const dir of [config.postsDir, path.join(config.postsDir, 'drafts'), path.join(config.postsDir, 'img')]) await writableDir(dir, problems, 'Articles');
  await readWritableFile(config.stateFile, problems, "État de l'admin (state.json)");
  await readWritableFile(config.auditFile, problems, 'Journal (audit.log)');
  await readWritableFile(path.join(config.dataDir, 'sessions.json'), problems, 'Sessions (sessions.json)');
  await writableDir(config.releasesDir, problems, 'Versions du site');
  await writableDir(path.join(config.releasesDir, '.cache', 'vite'), problems, 'Cache de Vite');
  await writableDir(path.dirname(config.currentLink), problems, 'Dossier du lien current');
  const current = await lstat(config.currentLink).catch(() => null);
  if (current && !current.isSymbolicLink()) problems.push(`${config.currentLink} est un vrai ${current.isDirectory() ? 'dossier' : 'fichier'} : ce doit être un lien symbolique créé par « npm run deploy ». Le renommer puis relancer le déploiement.`);
  if (current?.isSymbolicLink()) {
    const target = await stat(config.currentLink).catch(() => null);
    if (!target) problems.push(`${config.currentLink} pointe vers une version absente : relancer « npm run deploy ».`);
    else {
      // Ce que verrait nginx (www-data, ni propriétaire ni du groupe) : 404 partout sinon.
      const unreadable = await publicReadProblems(path.join(config.currentLink, 'index.html'), { tree: config.currentLink }).catch(error => [describeError(error)]);
      for (const problem of unreadable) problems.push(`Site en ligne illisible pour nginx : ${problem}. Corriger avec « chmod -R a+rX » sur la version, ou relancer « npm run deploy ».`);
    }
  }
  await access(path.join(config.siteDir, 'node_modules/vite/bin/vite.js')).catch(() => problems.push(`Vite introuvable dans ${config.siteDir}/node_modules : lancer « npm ci ».`));
  try { await run('git', ['-C', config.siteDir, 'rev-parse', '--is-inside-work-tree'], { timeout: 10_000 }); } catch (error) {
    const detail = `${error.stderr ?? ''}`.trim().split('\n')[0] || describeError(error);
    problems.push(`Git inutilisable dans ${config.siteDir} (${detail}). Le dépôt doit appartenir à l'utilisateur du service.`);
  }
  return problems;
}
