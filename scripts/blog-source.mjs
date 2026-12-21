// Source des articles publiés pour le site : module virtuel « virtual:blog-posts ».
// Le dossier vient de BLOG_DIR (articles hors dépôt, sur le serveur : /var/lib/xaviertrouche-blog/posts),
// sinon content/blog. Seuls les fichiers *.md à la racine du dossier sont lus : les brouillons
// (sous-dossier drafts/) ne sont jamais importés, donc jamais dans le site ni dans le JavaScript.
// Au build, seules les images de couverture des articles publiés sont copiées dans /blog/img/.
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import path from 'node:path';

export const VIRTUAL_ID = 'virtual:blog-posts';
const RESOLVED_ID = '\0' + VIRTUAL_ID;
export const COVER_PATTERN = /^\/blog\/img\/([a-z0-9]+(?:-[a-z0-9]+)*\.(?:webp|jpg|jpeg|png))$/;

export const blogDir = (root = process.cwd()) => path.resolve(root, process.env.BLOG_DIR || 'content/blog');

/** Articles publiés : { "/content/blog/<slug>.md": source }. Le libellé garde le chemin historique (statut « publié »). */
export function readPublishedSources(dir) {
  if (!existsSync(dir)) return {};
  const sources = {};
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.isFile() && entry.name.endsWith('.md')) sources[`/content/blog/${entry.name}`] = readFileSync(path.join(dir, entry.name), 'utf8');
  }
  return sources;
}

/** Couverture déclarée dans les métadonnées d'un article (ligne « cover: /blog/img/… »). */
export function coverOf(source) {
  const front = source.replace(/\r\n/g, '\n').match(/^---\n([\s\S]*?)\n---/)?.[1] ?? '';
  return front.match(/^cover:\s*"?([^"\n]*?)"?\s*$/m)?.[1] || null;
}

export function blogSource() {
  let dir;
  return {
    name: 'blog-source',
    configResolved(config) { dir = blogDir(config.root); },
    resolveId(id) { return id === VIRTUAL_ID ? RESOLVED_ID : null; },
    load(id) {
      if (id !== RESOLVED_ID) return null;
      return `export default ${JSON.stringify(readPublishedSources(dir))};`;
    },
    configureServer(server) {
      // Développement : un article publié ou retiré recharge la page.
      server.watcher.add(dir);
      const refresh = file => {
        if (path.dirname(file) !== dir || !file.endsWith('.md')) return;
        const module = server.moduleGraph.getModuleById(RESOLVED_ID);
        if (module) server.moduleGraph.invalidateModule(module);
        server.ws.send({ type: 'full-reload' });
      };
      for (const event of ['add', 'change', 'unlink']) server.watcher.on(event, refresh);
    },
    generateBundle() {
      for (const source of Object.values(readPublishedSources(dir))) {
        const cover = coverOf(source);
        if (!cover) continue;
        const name = cover.match(COVER_PATTERN)?.[1];
        if (!name) this.error(`Couverture invalide : ${cover}`);
        const file = path.join(dir, 'img', name);
        if (!existsSync(file)) this.error(`Couverture introuvable : ${file}`);
        this.emitFile({ type: 'asset', fileName: `blog/img/${name}`, source: readFileSync(file) });
      }
    },
  };
}
