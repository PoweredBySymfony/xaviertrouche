import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import path from 'node:path';

const origin = 'https://xaviertrouche.fr';
const sitemap = await readFile('dist/sitemap.xml', 'utf8');
const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc><lastmod>(\d{4}-\d{2}-\d{2})<\/lastmod>/g)].map(m => m[1]);
assert.ok(urls.length > 1, 'Le sitemap doit contenir les pages publiques');
assert.equal(new Set(urls).size, urls.length, 'Les URL du sitemap doivent être uniques');
const titles = new Set(), descriptions = new Set();
for (const url of urls) {
  assert.ok(url.startsWith(origin + '/'));
  const html = await readFile(path.join('dist', new URL(url).pathname, 'index.html'), 'utf8');
  const title = html.match(/<title>(.*?)<\/title>/)?.[1];
  const description = html.match(/<meta name="description" content="([^"]*)"/)?.[1];
  const decoded = description?.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
  assert.ok(title && decoded && decoded.length >= 140 && decoded.length <= 160, `${url} : titre ou description incorrects (${decoded?.length})`);
  assert.ok(!titles.has(title) && !descriptions.has(decoded), `${url} : métadonnées dupliquées`);
  titles.add(title); descriptions.add(decoded);
  assert.ok(html.includes(`<link rel="canonical" href="${url}" />`), `${url} : canonical incorrecte`);
  assert.ok(!/noindex/i.test(html), `${url} : noindex détecté`);
  const headings = [...html.matchAll(/<h([1-6])(?:\s|>)/g)].map(match => Number(match[1]));
  assert.equal(headings.filter(level => level === 1).length, 1, `${url} : un seul H1 attendu`);
  assert.ok(headings.every((level, index) => index === 0 || level <= headings[index - 1] + 1), `${url} : saut de niveaux de titres`);
  const data = JSON.parse(html.match(/<script id="structured-data" type="application\/ld\+json">(.*?)<\/script>/)?.[1] ?? '{}');
  assert.equal(data['@type'], url === origin + '/' ? 'ProfilePage' : 'BreadcrumbList');
}
assert.match(await readFile('dist/robots.txt', 'utf8'), /Sitemap: https:\/\/xaviertrouche\.fr\/sitemap\.xml/);
console.log(`SEO vérifié : ${urls.length} pages prérendues.`);
