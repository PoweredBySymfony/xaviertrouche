# Mise en ligne sur OpenResty / nginx

> Admin du blog en ligne : une fois installée (voir [docs/admin-en-ligne.md](../docs/admin-en-ligne.md), après feu vert de Xavier), la racine nginx devient `/var/www/xaviertrouche/current` et `npm run deploy` remplace `npm run build` dans la procédure ci-dessous.

Le site est généré dans `dist/` : chaque page publique possède son propre `index.html` et le sitemap est créé pendant le build. Le serveur doit utiliser `/var/www/xaviertrouche/dist` comme racine, servir ces fichiers et renvoyer 404 pour les URL inexistantes.

Intégrer les directives de `nginx-portfolio.conf` (redirections, ancien CV en 410 + noindex, adresses courtes des pages métier) dans le bloc `server` HTTPS existant, en remplaçant son ancien `location /`. Conserver les directives TLS et les éventuelles autres règles nécessaires au serveur. Ne pas ajouter une redirection générale de `/index.html` : nginx peut utiliser ce fichier en interne pour servir la racine.

Après publication des changements dans le dépôt distant, sur le serveur (Node 22 obligatoire, voir `.nvmrc`) :

```sh
cd /var/www/xaviertrouche
node -v
git pull --ff-only
rm -rf node_modules/.vite dist
npm ci
npm run build
npm test
```

- `npm ci` (et non `npm install`) installe exactement `package-lock.json` sans le modifier, ce qui évite qu'un `git pull` suivant soit bloqué.
- Le `.npmrc` du dépôt désactive les scripts d'installation (`ignore-scripts=true`) : esbuild et @swc/core reçoivent leur binaire natif par leurs paquets optionnels, aucune autorisation de script n'est nécessaire. Ne pas installer avec `--omit=optional`.
- Le prérendu et les tests chargent Vite sans scan des dépendances ni surveillance des fichiers (`scripts/vite-ssr.mjs`) : l'erreur « The server is being restarted or closed. Request is outdated [plugin vite:dep-scan] » ne doit plus apparaître.

Après modification de la configuration du serveur, vérifier puis recharger le service réellement utilisé :

```sh
sudo nginx -t
sudo systemctl reload nginx
```

Si le service est nommé `openresty`, utiliser `sudo openresty -t` puis `sudo systemctl reload openresty` à la place. Vérifier les redirections, les pages, le sitemap et le suivi Matomo depuis l'extérieur après déploiement. La configuration système existante n'est pas présente dans ce dépôt et doit être adaptée avant rechargement.

La directive `absolute_redirect off;` fait partie de ces directives : elle garantit des en-têtes `Location` relatifs (`/chef-de-projet-it-aix-en-provence/` et non `http://…:port/…`). Elle est déjà active sur le serveur ; la conserver si le bloc `server` est réécrit.

Contrôles après déploiement :

```sh
curl -sI https://xaviertrouche.fr/assets/CV_Master.pdf      # 410 + X-Robots-Tag: noindex, nofollow
curl -sI https://xaviertrouche.fr/chef-de-projet-it/         # 301, Location relatif : /chef-de-projet-it-aix-en-provence/
curl -sI https://xaviertrouche.fr/contact/                   # 200
```

Puis, dans Bing Webmaster Tools : soumettre à nouveau le sitemap et demander la suppression de l'URL `/assets/CV_Master.pdf` (outil « Bloquer des URL ») pour accélérer sa sortie de l'index.

## IndexNow (Bing) après déploiement

Le fichier de clé `/999a4bf03eb8ed8cd7b71fc666622c0c.txt` est publié avec le site (clé publique par conception). Après un déploiement qui ajoute ou modifie des pages, depuis le serveur ou un poste ayant le build :

```sh
curl -s https://xaviertrouche.fr/999a4bf03eb8ed8cd7b71fc666622c0c.txt   # doit afficher la clé
node scripts/indexnow.mjs          # aperçu : liste des URL du sitemap, rien n'est envoyé
node scripts/indexnow.mjs --send   # vérifie l'accueil et la clé en ligne, puis envoie à api.indexnow.org (200 ou 202)
```

Ne pas relancer l'envoi en boucle : une fois par déploiement utile suffit.
