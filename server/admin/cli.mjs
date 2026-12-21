// Commandes d'exploitation de l'admin en ligne (sur le serveur, en tant qu'utilisateur du service) :
//   node --env-file=/etc/xaviertrouche-admin.env server/admin/cli.mjs <commande>
//
//   deploy                 construit, teste et met en ligne le site avec les articles publiés (= npm run deploy)
//   rollback               remet en ligne la version précédente du site
//   releases               liste les versions construites
//   backup [dossier]       archive datée de ADMIN_DATA_DIR (articles, images, état chiffré, journal)
//   restore <archive>      restaure une archive (l'état actuel est d'abord sauvegardé), puis lancer deploy
//   reset-2fa <e-mail>     secours (téléphone perdu sans codes) : supprime la 2FA du compte et révoque ses sessions
//                          enregistrées (sessions.json) ; enrôlement à la connexion suivante
//   indexnow               vérifie que le site est en ligne (accueil, clé) puis signale la version en ligne à IndexNow
//
// restore et reset-2fa modifient l'état que le service garde en mémoire : arrêter le service avant
// (systemctl stop xaviertrouche-admin), le redémarrer après.
//   generate-key           affiche une clé ADMIN_ENCRYPTION_KEY neuve (32 octets, base64)
//   check                  vérifie l'installation (droits d'écriture, lien current lisible par nginx, Vite, Git) ; code de sortie 1 si problème
import { execFileSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { mkdir, readdir, rm, stat } from 'node:fs/promises';
import path from 'node:path';
import { loadConfig } from './config.mjs';
import { createPublisher } from './publisher.mjs';
import { createAudit, createStateStore } from './storage.mjs';
import { createSessions } from './sessions.mjs';
import { checkInstallation } from './preflight.mjs';

const stamp = () => new Date().toISOString().replace(/[-:]/g, '').replace('T', '-').slice(0, 15);

/** Archive tar.gz du dossier de données (hors sauvegardes elles-mêmes). Garde les 30 plus récentes. */
export async function backup(config, target = config.backupsDir, { keep = 30 } = {}) {
  await mkdir(target, { recursive: true, mode: 0o700 });
  const file = path.join(target, `blog-${stamp()}-${randomBytes(2).toString('hex')}.tar.gz`);
  const exclude = path.relative(config.dataDir, config.backupsDir);
  const args = ['-czf', file, '-C', config.dataDir];
  if (exclude && !exclude.startsWith('..')) args.push(`--exclude=./${exclude}`);
  args.push('.');
  execFileSync('tar', args, { stdio: 'inherit' });
  const archives = (await readdir(target)).filter(name => /^blog-.*\.tar\.gz$/.test(name)).sort().reverse();
  for (const name of archives.slice(keep)) await rm(path.join(target, name));
  return file;
}

/** Restauration : sauvegarde de sécurité de l'état actuel, puis extraction (posts/ remplacé en entier). */
export async function restore(config, archive) {
  await stat(archive);
  const listing = execFileSync('tar', ['-tzf', archive], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).split('\n').filter(Boolean);
  if (listing.some(entry => entry.startsWith('/') || entry.split('/').includes('..'))) throw new Error('Archive refusée : chemins hors du dossier de données.');
  const safety = await backup(config, config.backupsDir, { keep: 1000 });
  await rm(config.postsDir, { recursive: true, force: true });
  execFileSync('tar', ['-xzf', archive, '-C', config.dataDir, '--no-same-owner'], { stdio: 'inherit' });
  return safety;
}

/** Supprime la 2FA d'un compte et révoque ses sessions persistées : rien ne survit au redémarrage du service. */
export async function resetTwoFactor(config, email) {
  const state = await createStateStore(config.stateFile);
  await state.update(email, account => { account.totp = null; account.recovery = []; account.emailCode = null; });
  const sessions = createSessions({ file: path.join(config.dataDir, 'sessions.json'), onError: error => { throw error; } });
  const before = sessions.size;
  sessions.destroyAll(email);
  await sessions.flush();
  return { revoked: before - sessions.size };
}

// Commandes qui écrivent dans les données ou le site : jamais en root (fichiers créés inaccessibles ensuite
// au service xt-blog). Lancer avec : sudo -u xt-blog node server/admin/cli.mjs <commande>
const WRITES = new Set(['deploy', 'rollback', 'backup', 'restore', 'reset-2fa', 'indexnow']);

async function main([command, argument]) {
  if (WRITES.has(command) && process.getuid?.() === 0 && process.env.ADMIN_ALLOW_ROOT !== '1') {
    throw new Error(`Refus de lancer « ${command} » en root : les fichiers créés appartiendraient à root et le service ne pourrait plus les modifier.\nUtiliser : sudo -u xt-blog node server/admin/cli.mjs ${command}${argument ? ` ${argument}` : ''}`);
  }
  const config = loadConfig(process.env, { auth: false });
  const audit = createAudit(config.auditFile);
  switch (command) {
    case 'deploy': {
      const { release } = await createPublisher(config, { audit }).deploy({ reason: 'cli' });
      console.log(`En ligne : ${release}`);
      break;
    }
    case 'rollback': console.log(`En ligne : ${(await createPublisher(config, { audit }).rollback({ by: 'cli' })).release}`); break;
    case 'releases': for (const item of await createPublisher(config).list()) console.log(`${item.id}${item.current ? '  (en ligne)' : ''}`); break;
    case 'backup': console.log(`Sauvegarde : ${await backup(config, argument ? path.resolve(argument) : undefined)}`); break;
    case 'restore': {
      if (!argument) throw new Error('Usage : restore <archive.tar.gz>');
      const safety = await restore(config, path.resolve(argument));
      await audit.log('restauration', { archive: path.basename(argument), safety: path.basename(safety) });
      console.log(`Restauré. État précédent sauvegardé dans ${safety}.\nDémarrer le service (systemctl start xaviertrouche-admin) puis lancer « deploy ».`);
      break;
    }
    case 'reset-2fa': {
      const email = String(argument ?? '').toLowerCase();
      if (!email) throw new Error('Usage : reset-2fa <e-mail>');
      const { revoked } = await resetTwoFactor(config, email);
      await audit.log('2fa_reinitialisee_cli', { email, sessions_revoquees: revoked });
      console.log(`2FA supprimée pour ${email}, ${revoked} session(s) révoquée(s). Démarrer le service (systemctl start xaviertrouche-admin) : enrôlement obligatoire à la prochaine connexion.`);
      break;
    }
    case 'indexnow': {
      const result = await createPublisher(config, { audit, logger: { info: message => console.log(message), warn() {} } }).notifyIndexNow();
      console.log(result.ok ? `IndexNow : HTTP ${result.status}, ${result.urls} URL signalées.` : `IndexNow non envoyé : ${result.error}`);
      process.exitCode = result.ok ? 0 : 1;
      break;
    }
    case 'generate-key': console.log(randomBytes(32).toString('base64')); break;
    case 'check': {
      const problems = await checkInstallation(config);
      if (!problems.length) console.log('Installation prête : droits, lien current lisible par nginx, Vite et Git vérifiés.');
      for (const problem of problems) console.log(`✗ ${problem}`);
      process.exitCode = problems.length ? 1 : 0;
      break;
    }
    default:
      console.log('Commandes : deploy, rollback, releases, backup [dossier], restore <archive>, reset-2fa <e-mail>, indexnow, generate-key, check');
      process.exitCode = command ? 1 : 0;
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main(process.argv.slice(2)).catch(error => { console.error(error.message); process.exitCode = 1; });
}
