// Admin locale du blog : API servie uniquement par `npm run dev`, jamais déployée.
// Les brouillons sont écrits dans content/blog/drafts/ ; la publication, réservée à Xavier,
// déplace l'article dans content/blog/ avec sa date de validation. Le site, le pied de page
// et le sitemap sont ensuite générés par `npm run build`, après commit.
import { mkdir, readdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const today = () => new Date().toISOString().slice(0, 10);

export class BlogAdminError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

/**
 * Opérations sur les fichiers d'articles.
 * `format` est le module src/lib/blogFormat.ts (parseBlogPost, serializeBlogPost, splitBlogSource).
 */
export function createBlogStore({ dir, format }) {
  const draftsDir = path.join(dir, 'drafts');
  const fileOf = (slug, status) => path.join(status === 'draft' ? draftsDir : dir, `${slug}.md`);
  const label = (slug, status) => `/content/blog/${status === 'draft' ? 'drafts/' : ''}${slug}.md`;
  const checkSlug = slug => { if (!SLUG.test(slug ?? '')) throw new BlogAdminError(400, 'Adresse invalide : minuscules, chiffres et tirets uniquement.'); };
  const read = file => readFile(file, 'utf8').catch(error => { if (error.code === 'ENOENT') return null; throw error; });

  async function locate(slug) {
    checkSlug(slug);
    for (const status of ['draft', 'published']) {
      const source = await read(fileOf(slug, status));
      if (source !== null) return { status, source };
    }
    throw new BlogAdminError(404, 'Article introuvable.');
  }

  async function write(slug, status, fields, body) {
    const source = format.serializeBlogPost(fields, body);
    try { format.parseBlogPost(label(slug, status), source); } catch (error) { throw new BlogAdminError(422, error.message); }
    const file = fileOf(slug, status);
    await mkdir(path.dirname(file), { recursive: true });
    const temporary = `${file}.${process.pid}.tmp`;
    await writeFile(temporary, source);
    await rename(temporary, file);
  }

  const toFields = input => ({
    title: String(input.title ?? '').trim(),
    description: String(input.description ?? '').trim(),
    date: String(input.date ?? '').trim(),
    related: Array.isArray(input.related) ? input.related.map(String) : [],
  });

  async function details(slug) {
    const { status, source } = await locate(slug);
    const { fields, body } = format.splitBlogSource(label(slug, status), source);
    let post = null, error = null;
    try { post = format.parseBlogPost(label(slug, status), source); } catch (caught) { error = caught.message; }
    return { slug, status, fields, body, html: post?.html ?? null, error };
  }

  return {
    async list() {
      const entries = [];
      for (const status of ['draft', 'published']) {
        const names = await readdir(status === 'draft' ? draftsDir : dir).catch(() => []);
        for (const name of names.filter(name => name.endsWith('.md'))) {
          const slug = name.slice(0, -3);
          if (!SLUG.test(slug)) continue;
          const { fields, error } = await details(slug).catch(caught => ({ fields: {}, error: caught.message }));
          entries.push({ slug, status, title: fields.title ?? slug, date: fields.date ?? null, validated: fields.validated ?? null, error });
        }
      }
      return entries.sort((a, b) => (b.date ?? '').localeCompare(a.date ?? ''));
    },
    get: details,
    /** Crée un brouillon. */
    async create(slug, input) {
      checkSlug(slug);
      if ((await read(fileOf(slug, 'draft'))) !== null || (await read(fileOf(slug, 'published'))) !== null) throw new BlogAdminError(409, 'Un article porte déjà cette adresse.');
      await write(slug, 'draft', toFields(input), String(input.body ?? ''));
      return details(slug);
    },
    /** Modifie un article. Un article publié modifié repasse en brouillon : il doit être revalidé. */
    async update(slug, input) {
      const { status } = await locate(slug);
      await write(slug, 'draft', toFields(input), String(input.body ?? ''));
      if (status === 'published') await rm(fileOf(slug, 'published'));
      return details(slug);
    },
    /** Publication validée par Xavier : relecture confirmée, règles complètes vérifiées. */
    async publish(slug, { approvedBy } = {}) {
      if (approvedBy !== 'Xavier Trouche') throw new BlogAdminError(403, 'La publication doit être validée par Xavier Trouche.');
      const { status, source } = await locate(slug);
      if (status !== 'draft') throw new BlogAdminError(409, 'Article déjà publié.');
      const { fields, body } = format.splitBlogSource(label(slug, status), source);
      const related = (fields.related ?? '').split(',').map(key => key.trim()).filter(Boolean);
      await write(slug, 'published', { title: fields.title, description: fields.description ?? '', date: fields.date, related, validated: today() }, body);
      await rm(fileOf(slug, 'draft'));
      return details(slug);
    },
    /** Retire un article du site : il redevient un brouillon. */
    async unpublish(slug) {
      const { status, source } = await locate(slug);
      if (status !== 'published') throw new BlogAdminError(409, "L'article n'est pas publié.");
      const { fields, body } = format.splitBlogSource(label(slug, status), source);
      const related = (fields.related ?? '').split(',').map(key => key.trim()).filter(Boolean);
      await write(slug, 'draft', { title: fields.title, description: fields.description ?? '', date: fields.date, related }, body);
      await rm(fileOf(slug, 'published'));
      return details(slug);
    },
  };
}

const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]']);
const isLoopback = address => address === '127.0.0.1' || address === '::1' || address === '::ffff:127.0.0.1';

/** Requêtes acceptées : depuis la machine locale, sur un nom d'hôte local, et pour les écritures, depuis la page d'admin elle-même. */
export function isAllowedRequest({ method, headers, remoteAddress }) {
  if (!isLoopback(remoteAddress)) return false;
  const host = headers.host ?? '';
  if (!LOCAL_HOSTS.has(host.replace(/:\d+$/, ''))) return false;
  if (method === 'GET') return true;
  if (!/^application\/json\b/.test(headers['content-type'] ?? '')) return false;
  return headers.origin === `http://${host}`;
}

async function readJson(request) {
  let size = 0;
  const chunks = [];
  for await (const chunk of request) {
    size += chunk.length;
    if (size > 1_000_000) throw new BlogAdminError(413, 'Article trop volumineux.');
    chunks.push(chunk);
  }
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}'); } catch { throw new BlogAdminError(400, 'JSON invalide.'); }
}

export const API_PREFIX = '/__blog-admin/api/posts';

/** Plugin Vite : n'existe qu'avec le serveur de développement. */
export function blogAdmin({ dir = 'content/blog' } = {}) {
  return {
    name: 'blog-admin',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use(API_PREFIX, async (request, response) => {
        const send = (status, payload) => {
          response.statusCode = status;
          response.setHeader('Content-Type', 'application/json; charset=utf-8');
          response.setHeader('Cache-Control', 'no-store');
          response.end(JSON.stringify(payload));
        };
        try {
          if (!isAllowedRequest({ method: request.method, headers: request.headers, remoteAddress: request.socket.remoteAddress })) throw new BlogAdminError(403, 'Admin accessible uniquement en local.');
          const format = await server.ssrLoadModule('/src/lib/blogFormat.ts');
          const store = createBlogStore({ dir: path.resolve(server.config.root, dir), format });
          const [slug, action, extra] = (request.url ?? '/').split('?')[0].split('/').filter(Boolean).map(decodeURIComponent);
          const route = `${request.method} ${slug ? (action ? `/:slug/${action}` : '/:slug') : '/'}`;
          if (extra) throw new BlogAdminError(404, 'Route inconnue.');
          switch (route) {
            case 'GET /': return send(200, { posts: await store.list(), options: format.relatedOptions, types: format.relatedTypes });
            case 'GET /:slug': return send(200, await store.get(slug));
            case 'POST /:slug': return send(201, await store.create(slug, await readJson(request)));
            case 'PUT /:slug': return send(200, await store.update(slug, await readJson(request)));
            case 'POST /:slug/publish': return send(200, await store.publish(slug, await readJson(request)));
            case 'POST /:slug/unpublish': return send(200, await store.unpublish(slug));
            default: throw new BlogAdminError(404, 'Route inconnue.');
          }
        } catch (error) {
          send(error instanceof BlogAdminError ? error.status : 500, { error: error.message });
        }
      });
    },
  };
}
