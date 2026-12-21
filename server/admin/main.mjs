// Point d'entrée du service (systemd : deploy/xaviertrouche-admin.service).
import { createServer } from 'node:http';
import { loadConfig } from './config.mjs';
import { createContext } from './context.mjs';
import { describeError } from './errors.mjs';
import { checkInstallation } from './preflight.mjs';

// En root, les fichiers créés (journal, état, versions) appartiendraient à root et le service normal
// ne pourrait plus les modifier : cause typique d'« Erreur interne » à la publication suivante.
if (process.getuid?.() === 0 && process.env.ADMIN_ALLOW_ROOT !== '1') {
  console.error("Refus de démarrer en root : lancer le service avec l'utilisateur xt-blog (systemd le fait). Pour un essai local volontaire : ADMIN_ALLOW_ROOT=1.");
  process.exit(1);
}

const config = loadConfig();
const context = await createContext(config);

// Vérification de l'installation : problèmes affichés dans le journal systemd, le journal de l'admin et le tableau de bord.
const problems = await checkInstallation(config);
for (const problem of problems) console.error(`Installation : ${problem}`);
context.audit.log('verification_installation', { ok: problems.length === 0, problems: problems.slice(0, 10) });

// Une erreur asynchrone imprévue est journalisée sans arrêter le service (et donc sans couper les sessions).
process.on('unhandledRejection', error => {
  console.error('Erreur non gérée :', error);
  context.audit.log('erreur_non_geree', { error: describeError(error).slice(0, 500) });
});

const server = createServer(context.handler);
server.headersTimeout = 20_000;
server.requestTimeout = 60_000;
server.listen(config.port, config.host, () => {
  console.log(`Admin du blog : http://${config.host}:${config.port}/admin/ (origine publique ${config.publicOrigin}, ${config.allowedEmails.length} adresse(s) autorisée(s))`);
  context.audit.log('service_demarre', { allowed: config.allowedEmails.length });
});
const sweep = setInterval(() => { context.sessions.sweep(); context.limiter.sweep(); }, 5 * 60_000);
sweep.unref();
const stop = () => {
  context.sessions.flush().finally(() => server.close(() => process.exit(0)));
  setTimeout(() => process.exit(0), 5000).unref();
};
process.on('SIGTERM', stop);
process.on('SIGINT', stop);
