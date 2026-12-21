// Point d'entrée du service (systemd : deploy/xaviertrouche-admin.service).
import { createServer } from 'node:http';
import { loadConfig } from './config.mjs';
import { createContext } from './context.mjs';

const config = loadConfig();
const context = await createContext(config);
const server = createServer(context.handler);
server.headersTimeout = 20_000;
server.requestTimeout = 60_000;
server.listen(config.port, config.host, () => {
  console.log(`Admin du blog : http://${config.host}:${config.port}/admin/ (origine publique ${config.publicOrigin}, ${config.allowedEmails.length} adresse(s) autorisée(s))`);
  context.audit.log('service_demarre', { allowed: config.allowedEmails.length });
});
const sweep = setInterval(() => { context.sessions.sweep(); context.limiter.sweep(); }, 5 * 60_000);
sweep.unref();
const stop = () => { server.close(() => process.exit(0)); setTimeout(() => process.exit(0), 5000).unref(); };
process.on('SIGTERM', stop);
process.on('SIGINT', stop);
