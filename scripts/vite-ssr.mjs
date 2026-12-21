import { createServer } from 'vite';

// Serveur Vite utilisé uniquement pour charger les modules côté Node (prérendu, tests).
// - optimizeDeps.noDiscovery : pas de scan des dépendances du navigateur (« vite:dep-scan »),
//   inutile ici ; sur un serveur lent, ce scan tournait encore à la fermeture et échouait avec
//   « The server is being restarted or closed. Request is outdated ».
// - watch: null et hmr: false : aucun observateur de fichiers ni redémarrage pendant le build.
// - configLoader « runner » : la configuration est chargée sans fichier temporaire dans
//   node_modules/.vite-temp (droits d'écriture inutiles sur node_modules pour l'admin en ligne).
//   Le cache de Vite suit VITE_CACHE_DIR (voir vite.config.ts).
export function createSsrServer() {
  return createServer({
    configFile: 'vite.config.ts',
    configLoader: 'runner',
    appType: 'custom',
    logLevel: 'error',
    clearScreen: false,
    server: { middlewareMode: true, watch: null, hmr: false, preTransformRequests: false },
    optimizeDeps: { noDiscovery: true, include: [] },
  });
}
