# Mise en ligne sur OpenResty / nginx

Le site est généré dans `dist/` : chaque page publique possède son propre `index.html` et le sitemap est créé pendant le build. Le serveur doit utiliser `/var/www/xaviertrouche/dist` comme racine, servir ces fichiers et renvoyer 404 pour les URL inexistantes.

Intégrer les directives de `nginx-portfolio.conf` dans le bloc `server` HTTPS existant, en remplaçant son ancien `location /`. Conserver les directives TLS et les éventuelles autres règles nécessaires au serveur. Ne pas ajouter une redirection générale de `/index.html` : nginx peut utiliser ce fichier en interne pour servir la racine.

Après publication des changements dans le dépôt distant, sur le serveur :

```sh
cd /var/www/xaviertrouche
git pull
npm install
npm run build
npm test
```

Après modification de la configuration du serveur, vérifier puis recharger le service réellement utilisé :

```sh
sudo nginx -t
sudo systemctl reload nginx
```

Si le service est nommé `openresty`, utiliser `sudo openresty -t` puis `sudo systemctl reload openresty` à la place. Vérifier les redirections, les pages, le sitemap et le suivi Matomo depuis l'extérieur après déploiement. La configuration système existante n'est pas présente dans ce dépôt et doit être adaptée avant rechargement.
