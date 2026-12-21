// Droits de lecture du site publié. Le service tourne avec UMask=0027 (données privées) : sans
// correction, une version construite par xt-blog sort en 750/640 et nginx (www-data, ni propriétaire
// ni du groupe) ne peut rien lire : 404 partout (incident du 21 décembre 2026, release 20261221-084319-602).
// Chaque version est donc remise en 755 (dossiers) / 644 (fichiers) avant la bascule de « current »,
// puis contrôlée comme le verrait un utilisateur quelconque (bits « autres »).
import { chmod, lstat, readdir, realpath, stat } from 'node:fs/promises';
import path from 'node:path';

const DIR_MODE = 0o755;
const FILE_MODE = 0o644;

/** Remet toute l'arborescence en 755/644 (liens symboliques ignorés). Renvoie le nombre d'entrées corrigées. */
export async function makePublicTree(root) {
  let changed = 0;
  const visit = async (entry, info) => {
    const wanted = info.isDirectory() ? DIR_MODE : FILE_MODE;
    if ((info.mode & 0o7777) !== wanted) { await chmod(entry, wanted); changed++; }
    if (info.isDirectory()) {
      for (const name of await readdir(entry)) {
        const child = path.join(entry, name);
        const childInfo = await lstat(child);
        if (!childInfo.isSymbolicLink()) await visit(child, childInfo);
      }
    }
  };
  await visit(root, await lstat(root));
  return changed;
}

/** Rend un dossier traversable par tous (o+x), sans toucher au reste de ses droits. */
export async function makeTraversable(dir) {
  const info = await stat(dir);
  if (!(info.mode & 0o001)) await chmod(dir, (info.mode & 0o7777) | 0o055);
}

const describe = (entry, info) => `${entry} (${(info.mode & 0o777).toString(8)})`;

/**
 * Ce qu'un utilisateur autre que le propriétaire et hors du groupe (nginx, www-data) ne pourrait pas lire :
 * chaque dossier du chemin réel de `file` doit être traversable (o+x), le fichier lisible (o+r) ; avec
 * `tree`, toute l'arborescence de ce dossier est aussi parcourue. Renvoie la liste des problèmes.
 */
export async function publicReadProblems(file, { tree = null, limit = 5 } = {}) {
  const problems = [];
  let real;
  try { real = await realpath(file); } catch (error) { return [`${file} introuvable (${error.code ?? error.message})`]; }
  const parts = real.split(path.sep).filter(Boolean);
  for (let index = 0; index < parts.length; index++) {
    const entry = path.sep + parts.slice(0, index + 1).join(path.sep);
    const info = await stat(entry);
    const last = index === parts.length - 1;
    if (last ? !(info.mode & 0o004) : !(info.mode & 0o001)) problems.push(`${describe(entry, info)} : ${last ? 'non lisible' : 'non traversable'} par nginx`);
  }
  if (tree) {
    const blocked = [];
    let total = 0;
    const walk = async dir => {
      for (const name of await readdir(dir)) {
        const entry = path.join(dir, name);
        const info = await lstat(entry);
        if (info.isSymbolicLink()) continue;
        const ok = info.isDirectory() ? (info.mode & 0o005) === 0o005 : Boolean(info.mode & 0o004);
        if (!ok) { total++; if (blocked.length < limit) blocked.push(describe(entry, info)); }
        if (info.isDirectory()) await walk(entry);
      }
    };
    await walk(await realpath(tree));
    if (total) problems.push(`${total} fichier(s) ou dossier(s) illisibles par nginx dans ${tree}, par exemple ${blocked.join(', ')}`);
  }
  return problems;
}
