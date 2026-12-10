import assert from 'node:assert/strict';
import { createServer } from 'vite';

const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
try {
  const { parseBlogPost } = await vite.ssrLoadModule('/src/data/blog.ts');
  const description = 'Un exemple de description pour vérifier la génération des métadonnées et la publication du contenu Markdown dans le portfolio de Xavier Trouche.';
  const article = `---\ntitle: Un exemple de titre\ndescription: ${description}\ndate: 2027-01-15\n---\n\nIntroduction.\n\n## Contexte\n\nUn [lien](/#contact).\n`;
  const post = parseBlogPost('/content/blog/exemple.md', article);
  assert.equal(post.path, '/blog/exemple/');
  assert.equal(post.date, '2027-01-15');
  assert.match(post.html, /<h2>Contexte<\/h2>/);
  assert.match(post.html, /href="\/#contact"/);
  assert.throws(() => parseBlogPost('/content/blog/Exemple.md', article));
  assert.throws(() => parseBlogPost('/content/blog/exemple.md', article.replace('2027-01-15', '2027-02-30')));
  assert.throws(() => parseBlogPost('/content/blog/exemple.md', article.replace('## Contexte', '# Contexte')));
  assert.throws(() => parseBlogPost('/content/blog/exemple.md', article.replace('Introduction.', '<script>alert(1)</script>')));
  assert.throws(() => parseBlogPost('/content/blog/exemple.md', article.replace('/#contact', 'javascript:alert(1)')));
  console.log('Structure Markdown du blog vérifiée.');
} finally { await vite.close(); }
