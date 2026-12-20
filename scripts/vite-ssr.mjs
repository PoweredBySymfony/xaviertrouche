import { createServer } from 'vite';

// Serveur Vite utilisé uniquement pour charger les modules côté Node (prérendu, tests).
// - optimizeDeps.noDiscovery : pas de scan des dépendances du navigateur (« vite:dep-scan »),
//   inutile ici ; sur un serveur lent, ce scan tournait encore à la fermeture et échouait avec
//   « The server is being restarted or closed. Request is outdated ».
// - watch: null et hmr: false : aucun observateur de fichiers ni redémarrage pendant le build.
export function createSsrServer() {
  return createServer({
    configFile: 'vite.config.ts',
    appType: 'custom',
    logLevel: 'error',
    clearScreen: false,
    server: { middlewareMode: true, watch: null, hmr: false, preTransformRequests: false },
    optimizeDeps: { noDiscovery: true, include: [] },
  });
}
