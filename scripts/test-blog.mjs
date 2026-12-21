import assert from 'node:assert/strict';
import { mkdtemp, readdir, readFile, rm, writeFile, mkdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { createSsrServer } from './vite-ssr.mjs';
import { createBlogStore, isAllowedRequest } from './blog-admin.mjs';
import { coverOf, readPublishedSources } from './blog-source.mjs';

const vite = await createSsrServer();
const dir = await mkdtemp(path.join(tmpdir(), 'blog-'));
try {
  const format = await vite.ssrLoadModule('/src/lib/blogFormat.ts');
  const { parseBlogPost } = format;

  // Format des articles publiés.
  const description = 'Un exemple de description pour vérifier la génération des métadonnées et la publication du contenu Markdown dans le portfolio de Xavier Trouche.';
  const article = `---\ntitle: Un exemple de titre\ndescription: ${description}\ndate: 2027-01-15\nrelated: realisation:certificats-reseau, formation:but-informatique\nvalidated: 2027-01-16\n---\n\nIntroduction.\n\n## Contexte\n\nUn [lien](/#contact).\n`;
  const post = parseBlogPost('/content/blog/exemple.md', article);
  assert.equal(post.path, '/blog/exemple/');
  assert.equal(post.status, 'published');
  assert.equal(post.validated, '2027-01-16');
  assert.deepEqual(post.related.map(item => item.path), ['/realisation/certificats-reseau', '/apprentissage']);
  assert.match(post.html, /<h2>Contexte<\/h2>/);
  assert.match(post.html, /href="\/#contact"/);
  assert.throws(() => parseBlogPost('/content/blog/Exemple.md', article));
  assert.throws(() => parseBlogPost('/content/blog/exemple.md', article.replace('2027-01-15', '2027-02-30')));
  assert.throws(() => parseBlogPost('/content/blog/exemple.md', article.replace('## Contexte', '# Contexte')));
  assert.throws(() => parseBlogPost('/content/blog/exemple.md', article.replace('Introduction.', '<script>alert(1)</script>')));
  assert.throws(() => parseBlogPost('/content/blog/exemple.md', article.replace('/#contact', 'javascript:alert(1)')));
  assert.throws(() => parseBlogPost('/content/blog/exemple.md', article.replace('validated: 2027-01-16\n', '')), /validation/, 'Publication sans validation refusée');
  assert.throws(() => parseBlogPost('/content/blog/exemple.md', article.replace(/related: .*\n/, '')), /rattacher/, 'Rattachement obligatoire');
  assert.throws(() => parseBlogPost('/content/blog/exemple.md', article.replace('formation:but-informatique', 'formation:inconnue')), /inconnu/);
  assert.throws(() => parseBlogPost('/content/blog/exemple.md', article.replace('date:', 'status: published\ndate:')), /Métadonnée invalide/);

  assert.equal(post.readingMinutes, 1);
  assert.throws(() => parseBlogPost('/content/blog/exemple.md', article.replace('Introduction.', '[À compléter avec les réponses de Xavier]')), /Repère de brouillon/, 'Brouillon préparé non complété : publication refusée');
  assert.throws(() => parseBlogPost('/content/blog/exemple.md', article.replace('Introduction.', '[NOTE DE TRAVAIL] Requête visée')), /Repère de brouillon/);
  assert.equal(format.blogCategory(post), 'Projet');
  assert.equal(format.blogCategory(parseBlogPost('/content/blog/exemple.md', article.replace('realisation:certificats-reseau, ', ''))), 'Formation');
  assert.deepEqual(format.postsRelatedTo([post], '/realisation/certificats-reseau/'), [post], 'Lien retour depuis la page liée');
  assert.deepEqual(format.postsRelatedTo([post], '/realisation/portail-wifi-public'), []);

  // Données structurées et flux RSS d'un article publié.
  const seo = await vite.ssrLoadModule('/src/data/seo.ts');
  const page = { path: post.path, label: post.title, title: `${post.title} | Xavier Trouche`, description: post.description, lastmod: post.validated, post };
  const data = JSON.parse(JSON.stringify(seo.structuredData(page)));
  const byType = Object.fromEntries(data['@graph'].map(item => [item['@type'], item]));
  assert.equal(byType.BlogPosting.headline, post.title);
  assert.equal(byType.BlogPosting.datePublished, '2027-01-15');
  assert.equal(byType.BlogPosting.dateModified, '2027-01-16');
  assert.equal(byType.BlogPosting.author['@id'], byType.Person['@id'], 'Auteur relié à la Person');
  assert.equal(byType.Person.name, 'Xavier Trouche');
  assert.equal(byType.Person.sameAs.length, 3);
  assert.deepEqual(byType.BreadcrumbList.itemListElement.map(item => item.item), ['https://xaviertrouche.fr/', 'https://xaviertrouche.fr/blog/', 'https://xaviertrouche.fr/blog/exemple/']);
  const feed = seo.blogFeed([post]);
  assert.match(feed, /<link>https:\/\/xaviertrouche\.fr\/blog\/exemple\/<\/link>/);
  assert.match(feed, /<pubDate>Fri, 15 Jan 2027 08:00:00 GMT<\/pubDate>/);
  assert.match(feed, /<category>Projet<\/category>/);

  // Brouillons préparés de content/blog/drafts/ : valides comme brouillons, jamais publiables en l'état.
  for (const name of (await readdir('content/blog/drafts').catch(() => [])).filter(name => name.endsWith('.md'))) {
    const source = await readFile(path.join('content/blog/drafts', name), 'utf8');
    assert.equal(parseBlogPost(`/content/blog/drafts/${name}`, source).status, 'draft', name);
  }

  // Brouillons : règles allégées, jamais validés.
  const draft = parseBlogPost('/content/blog/drafts/exemple.md', `---\ntitle: Brouillon\ndate: 2027-01-15\nrelated: experience:nocika\n---\n`);
  assert.equal(draft.status, 'draft');
  assert.throws(() => parseBlogPost('/content/blog/drafts/exemple.md', article), /brouillon/);

  // Le site n'importe que content/blog/*.md : les brouillons n'y figurent pas.
  const blogSource = await readFile('src/data/blog.ts', 'utf8');
  assert.match(blogSource, /from 'virtual:blog-posts'/);
  // Module virtuel : seuls les *.md à la racine du dossier, jamais drafts/ ; couvertures des seuls articles publiés.
  await mkdir(path.join(dir, 'source', 'drafts'), { recursive: true });
  await writeFile(path.join(dir, 'source', 'publie.md'), '---\ntitle: A\ncover: /blog/img/publie-a1.webp\n---\n');
  await writeFile(path.join(dir, 'source', 'drafts', 'secret.md'), '---\ntitle: B\n---\n');
  const sources = readPublishedSources(path.join(dir, 'source'));
  assert.deepEqual(Object.keys(sources), ['/content/blog/publie.md'], 'Brouillons exclus du module virtuel');
  assert.equal(coverOf(sources['/content/blog/publie.md']), '/blog/img/publie-a1.webp');
  assert.deepEqual(readPublishedSources(path.join(dir, 'absent')), {});
  await rm(path.join(dir, 'source'), { recursive: true });
  const withCover = parseBlogPost('/content/blog/exemple.md', article.replace('validated:', 'category: Formation\ncover: /blog/img/exemple-1a2b.webp\nvalidated:'));
  assert.equal(withCover.cover, '/blog/img/exemple-1a2b.webp');
  assert.equal(format.blogCategory(withCover), 'Formation', 'Catégorie explicite prioritaire');
  assert.throws(() => parseBlogPost('/content/blog/exemple.md', article.replace('validated:', 'cover: https://evil.example/x.png\nvalidated:')), /couverture/);
  assert.throws(() => parseBlogPost('/content/blog/exemple.md', article.replace('validated:', 'category: Divers\nvalidated:')), /Catégorie/);
  assert.match(format.serializeBlogPost({ title: 'T', description: 'D', date: '2027-01-15', related: ['experience:nocika'], category: 'Projet', cover: '/blog/img/t.png' }, 'x'), /category: Projet\ncover: \/blog\/img\/t\.png\n/);
  const { blogPosts } = await vite.ssrLoadModule('/src/data/blog.ts');
  assert.ok(blogPosts.every(item => item.status === 'published' && item.validated), 'Seuls les articles validés sont publiés');

  // API locale : brouillon, validation, modification, retrait.
  const store = createBlogStore({ dir, format });
  const input = { title: 'Piloter un audit du SI', description, date: '2027-01-15', related: ['experience:ecir-apprentissage'], body: 'Texte.\n\n## Démarche\n\nDétails.' };
  await assert.rejects(store.create('../evasion', input), { status: 400 });
  await assert.rejects(store.create('audit', { ...input, related: [] }), { status: 422 });
  const created = await store.create('audit', input);
  assert.equal(created.status, 'draft');
  assert.deepEqual(await readdir(path.join(dir, 'drafts')), ['audit.md']);
  await assert.rejects(store.create('audit', input), { status: 409 });
  await assert.rejects(store.publish('audit', {}), { status: 403 }, 'Publication sans validation de Xavier refusée');
  await store.update('audit', { ...input, description: 'Trop court.' });
  await assert.rejects(store.publish('audit', { approvedBy: 'Xavier Trouche' }), { status: 422 }, 'Règles complètes vérifiées à la publication');
  await store.update('audit', input);
  const published = await store.publish('audit', { approvedBy: 'Xavier Trouche' });
  assert.equal(published.status, 'published');
  assert.match(published.fields.validated, /^\d{4}-\d{2}-\d{2}$/);
  assert.deepEqual((await readdir(dir)).filter(name => name.endsWith('.md')), ['audit.md']);
  assert.deepEqual(await readdir(path.join(dir, 'drafts')), []);
  assert.equal(parseBlogPost('/content/blog/audit.md', await readFile(path.join(dir, 'audit.md'), 'utf8')).related[0].path, '/experience/ecir-apprentissage');
  const edited = await store.update('audit', { ...input, title: 'Nouveau titre' });
  assert.equal(edited.status, 'draft', 'Un article publié modifié repasse en brouillon');
  assert.equal(edited.fields.validated, undefined);
  await store.publish('audit', { approvedBy: 'Xavier Trouche' });
  assert.equal((await store.unpublish('audit')).status, 'draft');
  await mkdir(path.join(dir, 'drafts'), { recursive: true });
  await writeFile(path.join(dir, 'drafts', 'casse.md'), 'sans métadonnées');
  assert.ok((await store.list()).find(item => item.slug === 'casse').error, 'Un fichier invalide est signalé sans bloquer la liste');

  // Accès à l'API réservé à la machine locale et à la page d'admin.
  const local = { remoteAddress: '127.0.0.1', headers: { host: 'localhost:8080', origin: 'http://localhost:8080', 'content-type': 'application/json' } };
  assert.ok(isAllowedRequest({ ...local, method: 'POST' }));
  assert.ok(isAllowedRequest({ ...local, method: 'GET' }));
  assert.ok(!isAllowedRequest({ ...local, method: 'GET', remoteAddress: '192.168.1.20' }), 'Accès réseau refusé');
  assert.ok(!isAllowedRequest({ ...local, method: 'GET', headers: { ...local.headers, host: 'evil.example:8080' } }), 'DNS rebinding refusé');
  assert.ok(!isAllowedRequest({ ...local, method: 'POST', headers: { ...local.headers, origin: 'https://evil.example' } }), 'Autre origine refusée');
  assert.ok(!isAllowedRequest({ ...local, method: 'POST', headers: { ...local.headers, 'content-type': 'text/plain' } }), 'Formulaire inter-sites refusé');
  console.log('Blog vérifié : format, brouillons, validation et API locale.');
} finally {
  await rm(dir, { recursive: true, force: true });
  await vite.close();
}
