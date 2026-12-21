// IndexNow (Bing, Yandex, Seznam…) : signale les URL du sitemap après un déploiement.
//   node scripts/indexnow.mjs            -> affiche ce qui serait envoyé
//   node scripts/indexnow.mjs --send     -> vérifie que le site est en ligne, puis envoie à api.indexnow.org
// L'admin l'appelle après chaque bascule (ADMIN_INDEXNOW=1) ; « node server/admin/cli.mjs indexnow » pour retenter.
// La clé n'est pas un secret : elle est publiée dans /<clé>.txt pour prouver la propriété du domaine.
import { readFile } from 'node:fs/promises';
import { setTimeout as sleep } from 'node:timers/promises';

export const INDEXNOW_KEY = '999a4bf03eb8ed8cd7b71fc666622c0c';
const host = 'xaviertrouche.fr';
const origin = `https://${host}`;

export async function sitemapUrls(file = `${process.env.OUT_DIR || 'dist'}/sitemap.xml`) {
  const sitemap = await readFile(file, 'utf8');
  return [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1]).filter(url => url.startsWith(origin + '/'));
}

export const payload = urlList => ({ host, key: INDEXNOW_KEY, keyLocation: `${origin}/${INDEXNOW_KEY}.txt`, urlList });

/**
 * Vérification publique : l'accueil répond 200 et la clé est servie telle quelle. Une version illisible
 * par nginx (404 partout) est ainsi détectée avant d'annoncer quoi que ce soit aux moteurs.
 * Renvoie null si tout est en ligne, sinon la cause du dernier échec.
 */
export async function checkOnline({ fetchImpl = fetch, attempts = 6, delayMs = 10_000, log = () => {} } = {}) {
  let cause = null;
  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      const home = await fetchImpl(`${origin}/`, { redirect: 'follow', signal: AbortSignal.timeout(15_000) });
      const key = await fetchImpl(`${origin}/${INDEXNOW_KEY}.txt`, { signal: AbortSignal.timeout(15_000) });
      const keyText = key.ok ? (await key.text()).trim() : '';
      if (!home.ok) cause = `accueil ${origin}/ en HTTP ${home.status}`;
      else if (!key.ok) cause = `clé introuvable en ligne : ${origin}/${INDEXNOW_KEY}.txt en HTTP ${key.status}`;
      else if (keyText !== INDEXNOW_KEY) cause = `clé en ligne différente : ${origin}/${INDEXNOW_KEY}.txt`;
      else return null;
    } catch (error) { cause = `site injoignable (${error.cause?.code ?? error.message})`; }
    log(`essai ${attempt}/${attempts} : ${cause}`);
    if (attempt < attempts) await sleep(delayMs);
  }
  return cause;
}

/** Vérifie que le site est en ligne puis envoie les URL du sitemap de outDir. Ne lève pas d'exception. */
export async function submitIndexNow({ outDir = process.env.OUT_DIR || 'dist', fetchImpl = fetch, attempts, delayMs, log } = {}) {
  let body;
  try { body = payload(await sitemapUrls(`${outDir}/sitemap.xml`)); } catch (error) { return { ok: false, error: `sitemap illisible (${error.code ?? error.message})` }; }
  const offline = await checkOnline({ fetchImpl, attempts, delayMs, log });
  if (offline) return { ok: false, error: `site non vérifié en ligne, rien n'est envoyé : ${offline}` };
  try {
    const response = await fetchImpl('https://api.indexnow.org/indexnow', { method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' }, body: JSON.stringify(body), signal: AbortSignal.timeout(30_000) });
    // 200 ou 202 = reçu.
    return response.ok ? { ok: true, status: response.status, urls: body.urlList.length } : { ok: false, status: response.status, error: `api.indexnow.org a répondu HTTP ${response.status}` };
  } catch (error) { return { ok: false, error: `envoi impossible (${error.cause?.code ?? error.message})` }; }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  if (!process.argv.includes('--send')) {
    const body = payload(await sitemapUrls());
    console.log(`Aperçu (rien n'est envoyé) : ${body.urlList.length} URL, clé ${body.keyLocation}`);
    console.log(body.urlList.join('\n'));
    console.log('Vérifier d\'abord que la clé est en ligne, puis relancer avec --send.');
  } else {
    const result = await submitIndexNow({ log: message => console.log(message) });
    console.log(result.ok ? `IndexNow : HTTP ${result.status}, ${result.urls} URL (200 ou 202 = reçu)` : `IndexNow : ${result.error}`);
    if (!result.ok) process.exitCode = 1;
  }
}
