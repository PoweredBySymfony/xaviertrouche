import { access, readFile, readdir } from 'node:fs/promises';
import assert from 'node:assert/strict';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { INDEXNOW_KEY } from './indexnow.mjs';
import { blogDir } from './blog-source.mjs';

// Dossier vérifié : dist, ou une version avant sa mise en ligne (OUT_DIR=releases/<id>).
const out = process.env.OUT_DIR || 'dist';
const origin = 'https://xaviertrouche.fr';
const sitemap = await readFile(path.join(out, 'sitemap.xml'), 'utf8');
const entries = [...sitemap.matchAll(/<loc>(.*?)<\/loc><lastmod>(\d{4}-\d{2}-\d{2})<\/lastmod>/g)];
const urls = entries.map(m => m[1]);
assert.equal(entries.length, (sitemap.match(/<url>/g) ?? []).length, 'Chaque URL du sitemap doit avoir un lastmod');
const today = new Date().toISOString().slice(0, 10);
for (const [, url, lastmod] of entries) assert.ok(lastmod <= today && lastmod >= '2022-01-01', `${url} : lastmod invalide (${lastmod})`);
assert.ok(urls.length > 1, 'Le sitemap doit contenir les pages publiques');
assert.equal(new Set(urls).size, urls.length, 'Les URL du sitemap doivent être uniques');
const metierDescriptions = new Map([
  ['/chef-de-projet-it-aix-en-provence/', 'Xavier Trouche, chef de projet IT au profil technique à Aix-en-Provence. Pilotage de projets SI, coordination, cadrage et déploiement. CDI dès septembre 2027.'],
  ['/product-owner-pmo-aix-en-provence/', 'Product Owner et PMO au profil technique en Provence : cadrage, backlog, priorisation, indicateurs et coordination. Disponible en CDI en septembre 2027.'],
  ['/developpeur-full-stack-provence/', 'Développeur full stack en Provence : applications web, API, tableaux de bord et outils internes. Profil technique orienté produit et pilotage.'],
]);
for (const pathname of ['/contact/']) assert.ok(urls.includes(origin + pathname), `Page absente du sitemap : ${pathname}`);
// Pages qui doivent porter le poste visé et la zone (accueil, métiers, études de cas, contact).
const targeted = /^\/(?:$|contact\/|chef-de-projet|product-owner|developpeur|vitiscan\/|vitiparcelles\/|realisation\/|experience\/)/;
const role = /chef de projet IT|Product Owner|PMO|développeur full stack|DevOps/i, area = /Provence|Aix|Marseille/;
const cvLinks = new Set();
const linksByPage = new Map();
for (const pathname of metierDescriptions.keys()) assert.ok(urls.includes(origin + pathname), `Page métier absente du sitemap : ${pathname}`);
const titles = new Set(), descriptions = new Set();
for (const url of urls) {
  assert.ok(url.startsWith(origin + '/'));
  const html = await readFile(path.join(out, new URL(url).pathname, 'index.html'), 'utf8');
  const title = html.match(/<title>(.*?)<\/title>/)?.[1];
  const description = html.match(/<meta name="description" content="([^"]*)"/)?.[1];
  const decoded = description?.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
  const expected = metierDescriptions.get(new URL(url).pathname);
  assert.ok(title && decoded && (!expected || decoded === expected) && decoded.length >= 140 && decoded.length <= 160, `${url} : titre ou description incorrects (${decoded?.length})`);
  assert.ok(!titles.has(title) && !descriptions.has(decoded), `${url} : métadonnées dupliquées`);
  titles.add(title); descriptions.add(decoded);
  if (targeted.test(new URL(url).pathname)) {
    assert.ok(role.test(decoded) && area.test(decoded), `${url} : poste et zone attendus dans la description`);
    assert.ok(role.test(title) || area.test(title), `${url} : poste ou zone attendu dans le titre`);
  }
  for (const match of html.matchAll(/href="([^"]+\.pdf)"/g)) cvLinks.add(match[1]);
  linksByPage.set(new URL(url).pathname, new Set([...html.matchAll(/href="([^"]+)"/g)].map(match => match[1])));
  assert.ok(html.includes(`<link rel="canonical" href="${url}" />`), `${url} : canonical incorrecte`);
  assert.ok(!/noindex/i.test(html), `${url} : noindex détecté`);
  const headings = [...html.matchAll(/<h([1-6])(?:\s|>)/g)].map(match => Number(match[1]));
  assert.equal(headings.filter(level => level === 1).length, 1, `${url} : un seul H1 attendu`);
  assert.ok(headings.every((level, index) => index === 0 || level <= headings[index - 1] + 1), `${url} : saut de niveaux de titres`);
  // Open Graph et Twitter Card : URL absolues du domaine.
  const property = name => html.match(new RegExp(`<meta (?:property|name)="${name}" content="([^"]*)"`))?.[1];
  assert.equal(property('og:url'), url, `${url} : og:url incorrecte`);
  assert.equal(property('og:title'), title, `${url} : og:title incorrect`);
  assert.ok(property('og:image')?.startsWith(origin + '/') && property('twitter:image')?.startsWith(origin + '/'), `${url} : image Open Graph absolue attendue`);
  assert.equal(property('twitter:card'), 'summary_large_image', `${url} : Twitter Card attendue`);
  // JSON-LD : JSON valide, Person unique reliée aux profils externes.
  const data = JSON.parse(html.match(/<script id="structured-data" type="application\/ld\+json">(.*?)<\/script>/)?.[1] ?? '{}');
  assert.equal(data['@context'], 'https://schema.org', `${url} : JSON-LD attendu`);
  const graph = data['@graph'] ?? [];
  const types = graph.map(item => item['@type']);
  const pathname = new URL(url).pathname;
  if (pathname === '/' || pathname === '/contact/') {
    assert.ok(types.includes('ProfilePage') && types.includes('Person'), `${url} : ProfilePage et Person attendus`);
    const personData = graph.find(item => item['@type'] === 'Person');
    assert.equal(personData.name, 'Xavier Trouche');
    assert.equal(personData.url, origin + '/');
    assert.match(personData.jobTitle, /chef de projet IT/i);
    assert.deepEqual(personData.sameAs, ['https://www.linkedin.com/in/xavier-trouche-918353218/', 'https://github.com/BakaAsta', 'https://www.malt.fr/profile/xaviertrouche'], `${url} : sameAs attendus`);
    assert.equal(graph.find(item => item['@type'] === 'ProfilePage').mainEntity['@id'], personData['@id']);
  }
  if (pathname !== '/') assert.ok(types.includes('BreadcrumbList'), `${url} : fil d'Ariane JSON-LD attendu`);
  for (const crumb of graph.filter(item => item['@type'] === 'BreadcrumbList').flatMap(item => item.itemListElement)) assert.ok(crumb.item.startsWith(origin + '/'), `${url} : fil d'Ariane avec URL absolues`);
  if (/^\/blog\/[^/]+\/$/.test(pathname)) {
    const article = graph.find(item => item['@type'] === 'BlogPosting');
    assert.ok(article?.datePublished && article.author?.['@id'] === origin + '/#person' && types.includes('Person'), `${url} : BlogPosting avec auteur Xavier Trouche attendu`);
    assert.equal(property('og:type'), 'article', `${url} : og:type article attendu`);
  }
}
// Accueil : titre et description commencent par le nom.
const homeHtml = await readFile(path.join(out, 'index.html'), 'utf8');
assert.match(homeHtml, /<title>Xavier Trouche /, 'Accueil : le titre doit commencer par « Xavier Trouche »');
assert.match(homeHtml, /<meta name="description" content="Xavier Trouche/, 'Accueil : la description doit commencer par « Xavier Trouche »');
// Blog : /blog/ et le flux RSS n'existent qu'à partir du premier article publié.
const hasBlog = urls.includes(origin + '/blog/');
assert.equal(hasBlog, urls.some(url => /\/blog\/[^/]+\/$/.test(url)), '/blog/ seulement avec au moins un article publié');
let feedExists = true;
try { await access(path.join(out, 'blog/feed.xml')); } catch { feedExists = false; }
assert.equal(feedExists, hasBlog, 'Flux RSS seulement avec au moins un article publié');
assert.equal(homeHtml.includes('application/rss+xml'), hasBlog, 'Flux RSS déclaré dans le head seulement avec des articles publiés');
if (hasBlog) {
  const feed = await readFile(path.join(out, 'blog/feed.xml'), 'utf8');
  const feedLinks = [...feed.matchAll(/<link>(.*?)<\/link>/g)].map(match => match[1]).slice(1);
  assert.deepEqual(feedLinks.sort(), urls.filter(url => /\/blog\/[^/]+\/$/.test(url)).sort(), 'Flux RSS : mêmes articles que le sitemap');
}
// Brouillons du blog : jamais suivis par git (dépôt public), jamais dans le build.
// Contrôles Git du dépôt : obligatoires en local (npm test). Lors d'une mise en ligne (OUT_DIR), un Git
// inutilisable sur le serveur ne bloque pas la publication ; l'absence de brouillons dans le build reste vérifiée.
let gitAvailable = true;
try { execFileSync('git', ['rev-parse', '--is-inside-work-tree'], { stdio: 'ignore' }); } catch { gitAvailable = false; }
if (gitAvailable || !process.env.OUT_DIR) {
  assert.deepEqual(execFileSync('git', ['ls-files', 'content/blog/drafts'], { encoding: 'utf8' }).trim().split('\n'), ['content/blog/drafts/.gitkeep'], 'Aucun brouillon ne doit être commité');
  assert.equal(execFileSync('git', ['check-ignore', 'content/blog/drafts/exemple.md'], { encoding: 'utf8' }).trim(), 'content/blog/drafts/exemple.md', 'Brouillons ignorés par git');
} else console.warn('Git indisponible : contrôles du dépôt ignorés pour cette mise en ligne.');
// Brouillons du dépôt local et du dossier d'articles utilisé pour ce build (BLOG_DIR, admin en ligne).
const draftDirs = [...new Set(['content/blog/drafts', path.join(blogDir(), 'drafts')])];
const draftNames = [];
// Un brouillon qui porte le nom d'un article publié (modifications en cours) n'est pas une fuite : seule la version publiée est en ligne.
const publishedNames = new Set((await readdir(blogDir()).catch(() => [])).filter(name => name.endsWith('.md')).map(name => name.slice(0, -3)));
for (const dir of draftDirs) for (const name of await readdir(dir).catch(() => [])) if (name.endsWith('.md') && !publishedNames.has(name.slice(0, -3))) draftNames.push(name.slice(0, -3));
const builtFiles = (await readdir(out, { recursive: true })).filter(name => /\.(?:html|js|xml)$/.test(name));
for (const name of builtFiles) {
  const content = await readFile(path.join(out, name), 'utf8');
  for (const draft of draftNames) assert.ok(!content.includes(`/blog/${draft}`) && !content.includes('avec les réponses de Xavier'), `Brouillon « ${draft} » présent dans ${name}`);
}
// IndexNow : fichier de clé publié à la racine.
assert.equal((await readFile(path.join(out, `${INDEXNOW_KEY}.txt`), 'utf8')).trim(), INDEXNOW_KEY, 'Fichier de clé IndexNow attendu');
// CV : un seul PDF lié, le CV à jour ; l'ancien CV est retiré (410 + noindex).
const cvUrl = (await readFile('src/data/profile.ts', 'utf8')).match(/cvUrl: "([^"]+)"/)?.[1];
assert.ok(cvUrl, 'cvUrl introuvable dans profile.ts');
assert.deepEqual([...cvLinks], [cvUrl], `Liens PDF attendus vers le CV à jour uniquement : ${[...cvLinks]}`);
await access(path.join(out, cvUrl));
assert.ok(!(await readdir(path.join(out, 'assets'))).some(name => /CV_Master/i.test(name)), 'Ancien CV présent dans le build');
const nginx = await readFile('deploy/nginx-portfolio.conf', 'utf8');
assert.match(nginx, /location = \/assets\/CV_Master\.pdf \{[^}]*X-Robots-Tag "noindex[^}]*return 410;/, 'Ancien CV : 410 + noindex attendus');
assert.match(nginx, /^absolute_redirect off;$/m, 'absolute_redirect off attendu (redirections relatives)');
const retired = await readFile(path.join(out, 'cv-retire.html'), 'utf8');
assert.ok(retired.includes('noindex') && retired.includes(`href="${cvUrl}"`), 'Page de CV retiré : noindex et lien vers le CV à jour');
assert.ok(!urls.some(url => url.includes('cv-retire')), 'Page de CV retiré hors sitemap');
for (const [alias, target] of [['/chef-de-projet-it/', '/chef-de-projet-it-aix-en-provence/'], ['/product-owner/', '/product-owner-pmo-aix-en-provence/'], ['/developpeur-full-stack/', '/developpeur-full-stack-provence/']]) {
  const rule = [...nginx.matchAll(/location ~ (\S+) \{ return 301 (\S+); \}/g)].find(([, pattern]) => new RegExp(pattern).test(alias));
  assert.equal(rule?.[2], target, `Redirection attendue : ${alias} -> ${target}`);
}
// Maillage interne : CV et contact en un clic partout ; accueil -> études de cas et profils ; études de cas -> profils.
const profilePaths = [...metierDescriptions.keys()];
for (const [pathname, links] of linksByPage) {
  assert.ok(links.has(cvUrl), `${pathname} : lien direct vers le CV attendu`);
  assert.ok(links.has('/contact/') || links.has('/#contact'), `${pathname} : lien vers le contact attendu`);
  if (/^\/(realisation|experience|project)\/|^\/(vitiscan|vitiparcelles)\/$/.test(pathname)) {
    assert.ok(profilePaths.some(profile => links.has(profile)), `${pathname} : lien vers une page profil attendu`);
    assert.ok(links.has('/contact/'), `${pathname} : lien vers la page contact attendu`);
  }
}
const home = linksByPage.get('/');
for (const pathname of urls.map(url => new URL(url).pathname).filter(p => p.startsWith('/realisation/'))) assert.ok(home.has(pathname), `Accueil : lien vers ${pathname} attendu`);
for (const profile of profilePaths) assert.ok(home.has(profile), `Accueil : lien vers ${profile} attendu`);
// Admin du blog : jamais dans le build.
for (const name of await readdir(path.join(out, 'assets'))) if (name.endsWith('.js')) assert.ok(!(await readFile(path.join(path.join(out, 'assets'), name), 'utf8')).includes('__blog-admin'), `Admin du blog dans le build : ${name}`);
const robots = await readFile(path.join(out, 'robots.txt'), 'utf8');
assert.match(robots, /Sitemap: https:\/\/xaviertrouche\.fr\/sitemap\.xml/);
assert.match(robots, /^Disallow: \/admin\/$/m, 'Admin en ligne exclue des robots');
assert.ok(!urls.some(url => new URL(url).pathname.startsWith('/admin')), 'Admin hors sitemap');
for (const name of builtFiles) assert.ok(!name.startsWith('admin'), `Admin dans le build : ${name}`);
console.log(`SEO vérifié : ${urls.length} pages prérendues.`);
