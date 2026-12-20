import { createServer } from 'vite';
import { renderToString } from 'react-dom/server';
import React from 'react';
import { StaticRouter } from 'react-router-dom';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import path from 'node:path';

const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
try {
  const { default: App } = await vite.ssrLoadModule('/src/App.tsx');
  const { pages, siteUrl, structuredData } = await vite.ssrLoadModule('/src/data/seo.ts');
  const template = await readFile('dist/index.html', 'utf8');
  const escape = value => value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const meta = (attribute, name, content) => `<meta ${attribute}="${name}" content="${escape(content)}" />`;
  for (const page of pages) {
    const url = siteUrl + page.path;
    const head = [
      `<title>${escape(page.title)}</title>`,
      `<link rel="canonical" href="${escape(url)}" />`,
      meta('name', 'description', page.description),
      meta('property', 'og:type', 'website'), meta('property', 'og:url', url),
      meta('property', 'og:title', page.title), meta('property', 'og:description', page.description),
      meta('property', 'og:image', siteUrl + '/img/og-image.png'),
      meta('name', 'twitter:card', 'summary_large_image'), meta('name', 'twitter:title', page.title),
      meta('name', 'twitter:description', page.description), meta('name', 'twitter:image', siteUrl + '/img/og-image.png'),
      `<script id="structured-data" type="application/ld+json">${JSON.stringify(structuredData(page)).replace(/</g, '\\u003c')}</script>`,
    ].join('\n    ');
    const app = renderToString(React.createElement(StaticRouter, { location: page.path }, React.createElement(App)));
    const output = template.replace('<!-- SEO_HEAD -->', head).replace('<!-- APP_HTML -->', app);
    const dir = path.join('dist', page.path);
    await mkdir(dir, { recursive: true });
    await writeFile(path.join(dir, 'index.html'), output);
  }
  // Les fichiers partagés affectent toutes les pages. Une modification non commitée
  // correspond à la date du build ; sinon on conserve la date du dernier commit.
  const dirty = execFileSync('git', ['status', '--porcelain', '--untracked-files=normal', '--', 'src', 'content/blog', 'index.html', 'scripts/prerender.mjs'], { encoding: 'utf8' }).trim();
  const lastmod = dirty ? new Date().toISOString().slice(0, 10) : execFileSync('git', ['log', '-1', '--format=%cs', '--', 'src', 'content/blog', 'index.html', 'scripts/prerender.mjs'], { encoding: 'utf8' }).trim();
  const entries = pages.map(page => `  <url><loc>${escape(siteUrl + page.path)}</loc><lastmod>${page.lastmod ?? lastmod}</lastmod></url>`).join('\n');
  await writeFile('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`);
  console.log(`Prérendu et sitemap : ${pages.length} pages.`);
} finally { await vite.close(); }
