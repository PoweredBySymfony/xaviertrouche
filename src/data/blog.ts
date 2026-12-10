import { marked } from 'marked';

export type BlogPost = { slug: string; path: string; title: string; description: string; date: string; html: string };

// Les articles sont des fichiers du dépôt, relus avant publication.
export function parseBlogPost(filename: string, source: string): BlogPost {
  const slug = filename.split('/').pop()?.replace(/\.md$/, '') ?? '';
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw new Error(`Nom d'article invalide : ${filename}`);
  const match = source.replace(/\r\n/g, '\n').match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!match) throw new Error(`Métadonnées manquantes : ${filename}`);
  const fields: Record<string, string> = {};
  for (const line of match[1].split('\n')) {
    const field = line.match(/^(title|description|date):\s*(.+)$/);
    if (!field || fields[field[1]]) throw new Error(`Métadonnée invalide : ${filename}`);
    fields[field[1]] = field[2].trim().replace(/^"(.*)"$/, '$1');
  }
  const { title, description, date } = fields;
  if (!title || !description || !/^\d{4}-\d{2}-\d{2}$/.test(date ?? '') || Number.isNaN(Date.parse(date)) || new Date(date).toISOString().slice(0, 10) !== date || !match[2].trim()) {
    throw new Error(`Titre, description, date ou contenu invalide : ${filename}`);
  }
  if (description.length < 140 || description.length > 160) throw new Error(`Description attendue entre 140 et 160 caractères : ${filename}`);
  let previousHeading = 1;
  const markdown = match[2];
  const tokens = marked.lexer(markdown);
  marked.walkTokens(tokens, token => {
    if (token.type === 'html') throw new Error(`HTML interdit dans un article : ${filename}`);
    if (token.type === 'heading') {
      if (token.depth < 2 || token.depth > previousHeading + 1) throw new Error(`Hiérarchie des titres invalide : ${filename}`);
      previousHeading = token.depth;
    }
    if ((token.type === 'link' || token.type === 'image') && !/^(?:https?:|mailto:|\/|#)/i.test(token.href)) throw new Error(`Lien invalide : ${filename}`);
  });
  return { slug, path: `/blog/${slug}/`, title, description, date, html: marked.parser(tokens) };
}

const files = import.meta.glob('/content/blog/*.md', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
export const blogPosts = Object.entries(files).map(([file, source]) => parseBlogPost(file, source)).sort((a, b) => b.date.localeCompare(a.date));
