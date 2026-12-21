// Articles du blog en ligne : fichiers Markdown hors dépôt, dans ADMIN_DATA_DIR/posts.
//   posts/<slug>.md          version publiée (lue par le build via BLOG_DIR)
//   posts/drafts/<slug>.md   brouillon, ou modifications en cours d'un article publié
//   posts/img/<fichier>      images de couverture (seules celles des articles publiés sont copiées au build)
// Un article publié reste en ligne tel quel pendant qu'on prépare ses modifications : elles ne
// remplacent la version publiée qu'à la publication suivante.
import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { writeFileAtomic } from './storage.mjs';
import { randomToken } from './security.mjs';

export class PostError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const today = () => new Date().toISOString().slice(0, 10);
const IMAGE_TYPES = [
  { ext: 'png', test: b => b.length > 8 && b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) },
  { ext: 'jpg', test: b => b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  { ext: 'webp', test: b => b.length > 12 && b.subarray(0, 4).toString('latin1') === 'RIFF' && b.subarray(8, 12).toString('latin1') === 'WEBP' },
];
export const MAX_COVER_BYTES = 3 * 1024 * 1024;

/** `format` : module src/lib/blogFormat.ts (parseBlogPost, splitBlogSource, serializeBlogPost, relatedOptions…). */
export function createPostStore({ dir, format }) {
  const draftsDir = path.join(dir, 'drafts');
  const imgDir = path.join(dir, 'img');
  const file = (slug, variant) => path.join(variant === 'draft' ? draftsDir : dir, `${slug}.md`);
  const label = (slug, variant) => `/content/blog/${variant === 'draft' ? 'drafts/' : ''}${slug}.md`;
  const readOrNull = target => readFile(target, 'utf8').catch(error => { if (error.code === 'ENOENT') return null; throw error; });
  const checkSlug = slug => { if (!SLUG.test(slug ?? '') || slug.length > 80) throw new PostError(400, 'Adresse invalide : minuscules, chiffres et tirets uniquement (80 caractères au plus).'); };

  async function raw(slug) {
    checkSlug(slug);
    return { draft: await readOrNull(file(slug, 'draft')), published: await readOrNull(file(slug, 'published')) };
  }

  function describe(slug, variant, source) {
    if (source === null) return null;
    let fields = {}, body = '', post = null, error = null;
    try { ({ fields, body } = format.splitBlogSource(label(slug, variant), source)); } catch (caught) { error = caught.message; }
    try { post = format.parseBlogPost(label(slug, variant), source); } catch (caught) { error ??= caught.message; }
    return { fields, body, post, error };
  }

  async function write(slug, variant, fields, body) {
    let source;
    try {
      source = format.serializeBlogPost(fields, body);
      format.parseBlogPost(label(slug, variant), source);
    } catch (error) { throw new PostError(422, error.message); }
    await writeFileAtomic(file(slug, variant), source, 0o640);
  }

  const toFields = input => ({
    title: String(input.title ?? '').trim(),
    description: String(input.description ?? '').replace(/\s+/g, ' ').trim(),
    date: String(input.date ?? '').trim(),
    related: [].concat(input.related ?? []).map(String).filter(Boolean),
    ...(input.category ? { category: String(input.category) } : {}),
    ...(input.cover ? { cover: String(input.cover) } : {}),
  });
  const fieldsFromSource = (slug, variant, source) => {
    const { fields, body } = format.splitBlogSource(label(slug, variant), source);
    return { fields: { ...toFields({ ...fields, related: (fields.related ?? '').split(',').map(key => key.trim()).filter(Boolean) }) }, body };
  };

  const store = {
    dir, draftsDir, imgDir,
    checkSlug,
    async list() {
      const slugs = new Set();
      for (const folder of [dir, draftsDir]) for (const name of await readdir(folder).catch(() => [])) if (name.endsWith('.md') && SLUG.test(name.slice(0, -3))) slugs.add(name.slice(0, -3));
      const entries = [];
      for (const slug of slugs) entries.push(await store.get(slug));
      return entries.sort((a, b) => (b.current.fields.date ?? '').localeCompare(a.current.fields.date ?? '') || a.slug.localeCompare(b.slug));
    },
    /** Les deux versions d'un article ; `current` = celle qu'on édite (brouillon s'il existe). */
    async get(slug) {
      const { draft, published } = await raw(slug);
      if (draft === null && published === null) throw new PostError(404, 'Article introuvable.');
      const view = { slug, draft: describe(slug, 'draft', draft), published: describe(slug, 'published', published) };
      view.current = view.draft ?? view.published;
      view.status = view.published ? (view.draft ? 'modifie' : 'publie') : 'brouillon';
      return view;
    },
    async create(slug, input) {
      const { draft, published } = await raw(slug);
      if (draft !== null || published !== null) throw new PostError(409, 'Un article porte déjà cette adresse.');
      await write(slug, 'draft', toFields(input), String(input.body ?? ''));
      return store.get(slug);
    },
    /** Enregistre un brouillon (ou les modifications d'un article publié, qui reste en ligne tel quel). */
    async save(slug, input) {
      await store.get(slug);
      await write(slug, 'draft', toFields(input), String(input.body ?? ''));
      return store.get(slug);
    },
    /** Publication : le brouillon devient la version publiée, avec la date de validation. */
    async publish(slug) {
      const { draft } = await raw(slug);
      if (draft === null) throw new PostError(409, 'Aucune modification à publier.');
      const { fields, body } = fieldsFromSource(slug, 'draft', draft);
      await write(slug, 'published', { ...fields, validated: today() }, body);
      await rm(file(slug, 'draft'));
    },
    /** Retrait du site : la version publiée redevient un brouillon (sauf si un brouillon plus récent existe déjà). */
    async unpublish(slug) {
      const { draft, published } = await raw(slug);
      if (published === null) throw new PostError(409, "L'article n'est pas publié.");
      if (draft === null) {
        const { fields, body } = fieldsFromSource(slug, 'published', published);
        await write(slug, 'draft', fields, body);
      }
      await rm(file(slug, 'published'));
    },
    async remove(slug) {
      const { draft, published } = await raw(slug);
      if (draft === null && published === null) throw new PostError(404, 'Article introuvable.');
      await rm(file(slug, 'draft'), { force: true });
      await rm(file(slug, 'published'), { force: true });
      return { wasPublished: published !== null };
    },
    /** État des deux fichiers, pour tout remettre en place si le build de la publication échoue. */
    async snapshot(slug) {
      const before = await raw(slug);
      return async () => {
        for (const variant of ['draft', 'published']) {
          if (before[variant] === null) await rm(file(slug, variant), { force: true });
          else { await mkdir(path.dirname(file(slug, variant)), { recursive: true }); await writeFile(file(slug, variant), before[variant]); }
        }
      };
    },
    /** Enregistre une image de couverture (PNG, JPEG ou WebP vérifiés par leur signature). */
    async saveCover(slug, buffer) {
      checkSlug(slug);
      if (!buffer?.length) return null;
      if (buffer.length > MAX_COVER_BYTES) throw new PostError(413, 'Image trop lourde (3 Mo au plus).');
      const type = IMAGE_TYPES.find(item => item.test(buffer));
      if (!type) throw new PostError(415, 'Image refusée : PNG, JPEG ou WebP uniquement.');
      const name = `${slug}-${randomToken(6).toLowerCase().replace(/[^a-z0-9]/g, '') || 'img'}.${type.ext}`;
      await mkdir(imgDir, { recursive: true });
      await writeFile(path.join(imgDir, name), buffer, { mode: 0o640 });
      return `/blog/img/${name}`;
    },
    /** Fichier d'une couverture pour l'aperçu dans l'admin. */
    coverFile(name) {
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*\.(?:webp|jpg|png)$/.test(name ?? '')) return null;
      return path.join(imgDir, name);
    },
  };
  return store;
}
