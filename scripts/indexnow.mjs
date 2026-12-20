// IndexNow (Bing, Yandex, Seznam…) : signale les URL du sitemap après un déploiement.
// À lancer à la main par Xavier, une fois le site en ligne : par défaut, simple aperçu sans envoi.
//   node scripts/indexnow.mjs            -> affiche ce qui serait envoyé
//   node scripts/indexnow.mjs --send     -> envoie la liste à api.indexnow.org
// La clé n'est pas un secret : elle est publiée dans /<clé>.txt pour prouver la propriété du domaine.
import { readFile } from 'node:fs/promises';

export const INDEXNOW_KEY = '999a4bf03eb8ed8cd7b71fc666622c0c';
const host = 'xaviertrouche.fr';
const origin = `https://${host}`;

export async function sitemapUrls(file = `${process.env.OUT_DIR || 'dist'}/sitemap.xml`) {
  const sitemap = await readFile(file, 'utf8');
  return [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1]).filter(url => url.startsWith(origin + '/'));
}

export const payload = urlList => ({ host, key: INDEXNOW_KEY, keyLocation: `${origin}/${INDEXNOW_KEY}.txt`, urlList });

if (import.meta.url === `file://${process.argv[1]}`) {
  const body = payload(await sitemapUrls());
  if (!process.argv.includes('--send')) {
    console.log(`Aperçu (rien n'est envoyé) : ${body.urlList.length} URL, clé ${body.keyLocation}`);
    console.log(body.urlList.join('\n'));
    console.log('Vérifier d\'abord que la clé est en ligne, puis relancer avec --send.');
  } else {
    const key = await fetch(body.keyLocation);
    if (!key.ok || (await key.text()).trim() !== INDEXNOW_KEY) throw new Error(`Clé introuvable en ligne : ${body.keyLocation}`);
    const response = await fetch('https://api.indexnow.org/indexnow', { method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' }, body: JSON.stringify(body) });
    console.log(`IndexNow : HTTP ${response.status} (200 ou 202 = reçu)`);
    if (!response.ok) process.exitCode = 1;
  }
}
