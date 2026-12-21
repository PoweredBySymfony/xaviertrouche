import { marked } from 'marked';
import { projects } from '@/data/projects';
import { realisations } from '@/data/realisations';
import { caseStudies } from '@/data/experiences';
import { apps } from '@/data/apps';
import { formations } from '@/data/formations';

// Format des articles du blog, partagé par le site (build) et l'admin locale (npm run dev).
// Un brouillon est un fichier Markdown de content/blog/drafts/ : il n'est jamais importé par le site,
// donc jamais publié ni embarqué dans le JavaScript. Un article publié est un fichier de content/blog/
// portant la date de validation de Xavier ; il est généré, lié au pied de page et ajouté au sitemap.

export type BlogStatus = 'draft' | 'published';
export type RelatedLink = { key: string; type: string; label: string; path: string };
export type BlogFields = { title: string; description: string; date: string; related: string[]; category?: string; cover?: string; validated?: string };
export type BlogPost = Omit<BlogFields, 'related'> & { slug: string; path: string; status: BlogStatus; related: RelatedLink[]; html: string; words: number; readingMinutes: number };

export const relatedTypes = {
  realisation: "Étude de cas",
  experience: 'Expérience',
  formation: 'Formation',
  project: 'Projet du BUT',
  app: 'Application',
} as const;

// Contenus du portfolio auxquels un article peut être rattaché : clé « type:slug ».
export const relatedOptions: RelatedLink[] = [
  ...realisations.map(r => ({ key: `realisation:${r.slug}`, type: 'realisation', label: r.title, path: `/realisation/${r.slug}` })),
  ...caseStudies.map(c => ({ key: `experience:${c.slug}`, type: 'experience', label: `${c.role} — ${c.organization}`, path: `/experience/${c.slug}` })),
  ...formations.map(f => ({ key: `formation:${f.slug}`, type: 'formation', label: f.label, path: f.path })),
  ...projects.map(p => ({ key: `project:${p.slug}`, type: 'project', label: p.title, path: `/project/${p.slug}` })),
  ...apps.map(a => ({ key: `app:${a.slug}`, type: 'app', label: a.name, path: a.path })),
];
// Catégorie affichée sur /blog/, déduite du premier contenu lié.
// Une catégorie choisie explicitement (champ « category ») l'emporte.
const categories: Record<string, string> = { realisation: 'Projet', app: 'Projet', project: 'Projet', experience: 'Expérience', formation: 'Formation' };
export const blogCategories = ['Projet', 'Expérience', 'Formation'] as const;
export const blogCategory = (post: Pick<BlogPost, 'related'> & { category?: string }) => post.category || (categories[post.related[0]?.type] ?? 'Projet');
// Image de couverture : fichier servi sous /blog/img/ (copié au build depuis BLOG_DIR/img/).
export const COVER_PATTERN = /^\/blog\/img\/[a-z0-9]+(?:-[a-z0-9]+)*\.(?:webp|jpg|jpeg|png)$/;

/** Articles rattachés à une page du portfolio (lien retour depuis la page du projet, de l'expérience ou de la formation). */
export const postsRelatedTo = <T extends Pick<BlogPost, 'related'>>(posts: T[], pathname: string) => {
  const normalize = (value: string) => value.replace(/\/+$/, '').toLowerCase() || '/';
  return posts.filter(post => post.related.some(item => normalize(item.path) === normalize(pathname)));
};

// Repères laissés dans les brouillons préparés : un article qui en contient encore ne peut pas être publié.
export const DRAFT_MARKERS = ['[À COMPLÉTER', '[NOTE DE TRAVAIL'];

const relatedByKey = new Map(relatedOptions.map(option => [option.key, option]));

export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const FIELDS = ['title', 'description', 'date', 'related', 'category', 'cover', 'validated'] as const;
const isDate = (value?: string) => /^\d{4}-\d{2}-\d{2}$/.test(value ?? '') && !Number.isNaN(Date.parse(value!)) && new Date(value!).toISOString().slice(0, 10) === value;

export const formatBlogDate = (date: string) => new Intl.DateTimeFormat('fr-FR', { timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(date));

/** Sépare les métadonnées et le texte Markdown d'un fichier d'article. */
export function splitBlogSource(filename: string, source: string) {
  const match = source.replace(/\r\n/g, '\n').match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!match) throw new Error(`Métadonnées manquantes : ${filename}`);
  const fields: Record<string, string> = {};
  for (const line of match[1].split('\n')) {
    const field = line.match(/^([a-z]+):\s*(.*)$/);
    if (!field || !(FIELDS as readonly string[]).includes(field[1]) || field[1] in fields) throw new Error(`Métadonnée invalide : ${filename}`);
    fields[field[1]] = field[2].trim().replace(/^"(.*)"$/, '$1');
  }
  return { fields, body: match[2] };
}

export function parseBlogPost(filename: string, source: string): BlogPost {
  const slug = filename.split('/').pop()?.replace(/\.md$/, '') ?? '';
  if (!SLUG_PATTERN.test(slug)) throw new Error(`Nom d'article invalide : ${filename}`);
  const { fields, body } = splitBlogSource(filename, source);
  const { title, description = '', date, validated, category, cover } = fields;
  const status: BlogStatus = /\/drafts\/[^/]+$/.test(filename) ? 'draft' : 'published';
  if (!title || !isDate(date)) throw new Error(`Titre ou date invalide : ${filename}`);
  const keys = (fields.related ?? '').split(',').map(key => key.trim()).filter(Boolean);
  if (!keys.length) throw new Error(`Article à rattacher à au moins un projet, une expérience ou une formation : ${filename}`);
  if (new Set(keys).size !== keys.length) throw new Error(`Rattachement en double : ${filename}`);
  if (category && !(blogCategories as readonly string[]).includes(category)) throw new Error(`Catégorie inconnue « ${category} » : ${filename}`);
  if (cover && !COVER_PATTERN.test(cover)) throw new Error(`Image de couverture invalide : ${filename}`);
  const related = keys.map(key => {
    const option = relatedByKey.get(key);
    if (!option) throw new Error(`Rattachement inconnu « ${key} » : ${filename}`);
    return option;
  });
  if (status === 'published') {
    if (!isDate(validated)) throw new Error(`Article publié sans date de validation par Xavier : ${filename}`);
    if (!body.trim()) throw new Error(`Article publié sans contenu : ${filename}`);
    if (description.length < 140 || description.length > 160) throw new Error(`Description attendue entre 140 et 160 caractères : ${filename}`);
    if (title.length > 90) throw new Error(`Titre trop long (90 caractères au plus) : ${filename}`);
    const marker = DRAFT_MARKERS.find(item => body.toUpperCase().includes(item));
    if (marker) throw new Error(`Repère de brouillon « ${marker}… » encore présent : ${filename}`);
  } else if (validated) throw new Error(`Un brouillon ne peut pas être validé : ${filename}`);
  let previousHeading = 1;
  const tokens = marked.lexer(body);
  marked.walkTokens(tokens, token => {
    if (token.type === 'html') throw new Error(`HTML interdit dans un article : ${filename}`);
    if (token.type === 'heading') {
      if (token.depth < 2 || token.depth > previousHeading + 1) throw new Error(`Hiérarchie des titres invalide : ${filename}`);
      previousHeading = token.depth;
    }
    if ((token.type === 'link' || token.type === 'image') && !/^(?:https?:|mailto:|\/|#)/i.test(token.href)) throw new Error(`Lien invalide : ${filename}`);
  });
  const words = body.replace(/[#>*_`[\]()!-]/g, ' ').split(/\s+/).filter(Boolean).length;
  return { slug, path: `/blog/${slug}/`, title, description, date, status, ...(category ? { category } : {}), ...(cover ? { cover } : {}), ...(validated ? { validated } : {}), related, html: marked.parser(tokens), words, readingMinutes: Math.max(1, Math.round(words / 200)) };
}

/** Écrit un fichier d'article ; le résultat est relu par parseBlogPost avant d'être enregistré. */
export function serializeBlogPost(fields: BlogFields, body: string) {
  const lines = [`title: ${fields.title}`, `description: ${fields.description}`, `date: ${fields.date}`, `related: ${fields.related.join(', ')}`];
  if (fields.category) lines.push(`category: ${fields.category}`);
  if (fields.cover) lines.push(`cover: ${fields.cover}`);
  if (fields.validated) lines.push(`validated: ${fields.validated}`);
  for (const line of lines) if (/[\r\n]/.test(line)) throw new Error('Les métadonnées tiennent sur une seule ligne.');
  return `---\n${lines.join('\n')}\n---\n\n${body.replace(/\r\n/g, '\n').trim()}\n`;
}
