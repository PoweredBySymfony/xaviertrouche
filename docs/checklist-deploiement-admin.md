# Checklist de déploiement de l'admin du blog en ligne

À suivre dans l'ordre, **seulement après le feu vert explicite de Xavier**. Chaque étape indique qui la fait. Le détail des commandes est dans [admin-en-ligne.md](admin-en-ligne.md).

Règle permanente : aucun secret (code secret du client Google, clé Resend, clé de chiffrement, code Authenticator, code de récupération) ne passe par le chat, par Git ou par une capture d'écran. Les secrets vont directement dans `/etc/xaviertrouche-admin.env` sur le serveur.

## État au 21 décembre 2026

- Code : branche `feat/admin-blog-en-ligne`, non poussée, pas sur `main`. Build, tests, test de bout en bout, lint, typecheck et audit sont au vert.
- Google Cloud (fait par Muse) :
  - projet `portfolio-xavier-trouche`, facturation désactivée ;
  - consentement externe en statut « Test », avec `xtrouche@gmail.com` comme utilisateur de test ;
  - client Web avec la redirection `https://xaviertrouche.fr/admin/auth/google/callback`.
- Resend : compte `xtrouche@gmail.com`, offre gratuite, clé « Portfolio » (Sending access) détenue par Xavier. La phase de test utilise `onboarding@resend.dev`.

## Phase 0 — Avant le jour J (sans toucher au serveur)

- [ ] **Xavier** relit `docs/admin-en-ligne.md` et tranche les points serveur :
  - sudo ;
  - utilisateur `xt-blog` ;
  - Node 22 installé pour tout le système ;
  - racine nginx vers `current` ;
  - `location /admin/` ;
  - HTTPS sortant vers Google et Resend.
- [ ] **Xavier**, recommandé : faire un essai local avec le vrai Google et le vrai Resend, pour repérer une erreur de configuration avant la production. Voir l'annexe A.
- [ ] **Xavier** donne son feu vert pour fusionner la branche. **Claude** pousse la branche, ouvre la pull request, et Xavier fusionne dans `main`. Le serveur déploie depuis `main`.

## Phase 1 — Préparation du serveur

Ces commandes sont lancées par **Xavier**, ou par un agent avec son accord explicite.

1. [ ] Vérifier que Node 22 est installé pour tout le système : `/usr/bin/node -v` doit afficher v22.x. Sinon, l'installer pour tout le système, pas avec nvm sous `/root`.
2. [ ] Vérifier l'accès sortant :
   ```sh
   curl -sI https://oauth2.googleapis.com | head -1
   curl -s https://www.googleapis.com/oauth2/v3/certs | head -c 80
   curl -sI https://api.resend.com | head -1
   ```
3. [ ] Créer l'utilisateur `xt-blog` et le dossier de données, puis donner `/var/www/xaviertrouche` à `xt-blog`. Ensuite, toute commande dans ces dossiers se lance avec `sudo -u xt-blog`, jamais en root :
   - **ne jamais créer à la main** `audit.log`, `state.json` ou `sessions.json` : le service les crée lui-même en 600 ;
   - le cache de Vite est dans `releases/.cache/vite` et la configuration de Vite n'écrit plus dans `node_modules/.vite-temp` : aucun droit spécial n'est nécessaire sur `node_modules` ;
   - le détail est dans la section « Droits » de `admin-en-ligne.md`.
4. [ ] Récupérer le code fusionné :
   ```sh
   sudo -u xt-blog git pull --ff-only
   sudo -u xt-blog npm ci
   ```
5. [ ] Sauvegarder la configuration nginx actuelle avant toute modification, par exemple dans `/root/nginx-avant-admin.conf`.

## Phase 2 — Secrets (directement sur le serveur)

6. [ ] **Xavier** crée le fichier d'environnement :
   ```sh
   install -m 640 -o root -g xt-blog deploy/admin.env.example /etc/xaviertrouche-admin.env
   ```
7. [ ] **Xavier** remplit `/etc/xaviertrouche-admin.env` en éditant le fichier sur le serveur :
   - `ADMIN_ALLOWED_EMAILS=xtrouche@gmail.com` ;
   - `ADMIN_ENCRYPTION_KEY` : générer la valeur avec `sudo -u xt-blog node server/admin/cli.mjs generate-key`. Ce fichier est son seul emplacement : la perdre oblige à faire `reset-2fa` ;
   - `GOOGLE_CLIENT_ID`, avec l'ID du client « Admin blog Xavier Trouche » ;
   - `GOOGLE_CLIENT_SECRET` : comme prévu par Muse, **Muse ou Xavier régénère le code secret** dans Google Auth Platform › Clients › Admin blog Xavier Trouche › Ajouter un code secret. **Xavier** le colle immédiatement dans le fichier ;
   - `RESEND_API_KEY`, collée par **Xavier** ;
   - `RESEND_FROM` : garder la valeur par défaut, `onboarding@resend.dev`.

   Les variables s'appellent `GOOGLE_CLIENT_ID` et `GOOGLE_CLIENT_SECRET` : ce ne sont pas les noms `OAUTH_…` du fichier `.env.local` du poste de développement.
8. [ ] **Muse** désactive l'ancien code secret dans la console Google, une fois la connexion validée en phase 5.
9. [ ] **Xavier** supprime les copies locales des secrets devenues inutiles, par exemple les valeurs de `.env.local` sur le poste de développement, une fois la production validée.

## Phase 3 — Données et première version

10. [ ] **Xavier** transfère les brouillons locaux vers le serveur avec `scp` ou `rsync`, jamais par Git. Les brouillons sont dans `content/blog/drafts/*.md` :
    - `but-informatique-sete-retour-experience` ;
    - `refonte-outil-tableaux-de-bord-droits` ;
    - `simgame-clean-my-calanques-pmo-p3` ;
    - `vitiscan-application-android-kotlin`.

    Destination : `/var/lib/xaviertrouche-blog/posts/drafts/`, avec le propriétaire `xt-blog` et les droits 640.
11. [ ] Construire la première version :
    ```sh
    cd /var/www/xaviertrouche && sudo -u xt-blog npm run deploy
    ```
    Attendu : `En ligne : <id>`, ainsi que `releases/<id>/` et le lien `current` créés. Comme aucun article n'est encore publié, le site est identique à l'actuel.
11 bis. [ ] Vérifier l'installation : `sudo -u xt-blog npm run admin:check` doit afficher « Installation prête ». Sinon, corriger chaque ligne `✗` (chemin et cause indiqués) avant d'aller plus loin.
12. [ ] Installer les unités systemd et lancer le service et le timer de sauvegarde :
    ```sh
    systemctl daemon-reload
    systemctl enable --now xaviertrouche-admin xaviertrouche-admin-backup.timer
    ```
13. [ ] Contrôler le service avant d'ouvrir l'accès public :
    ```sh
    journalctl -u xaviertrouche-admin -n 20
    curl -sI http://127.0.0.1:8787/admin/ | head -1
    ```
    Le journal doit afficher le démarrage avec une adresse autorisée, et `curl` doit répondre 200.

Sur le tableau de bord de l'admin, aucun encadré rouge « Installation incomplète » ne doit apparaître.

## Phase 4 — Bascule nginx

14. [ ] Modifier le bloc `server` HTTPS :
    - remplacer `root …/dist;` par `root /var/www/xaviertrouche/current;` ;
    - ajouter le bloc `location /admin/` de `deploy/nginx-portfolio.conf`.
15. [ ] `nginx -t` (ou `openresty -t`), puis recharger le service.
16. [ ] Faire immédiatement les vérifications du site public, ci-dessous.

**Retour arrière si quelque chose casse** :
1. Remettre `root …/dist;`, retirer `location /admin/` et recharger nginx. `dist/` est toujours présent.
2. `systemctl stop xaviertrouche-admin`.

Le site revient alors exactement à son état d'avant.

## Phase 5 — Premier accès et sécurité

17. [ ] **Xavier**, lui-même et depuis son navigateur :
    1. Ouvrir `https://xaviertrouche.fr/admin/` et se connecter avec Google.
    2. Scanner le QR code et saisir le premier code.
    3. **Noter les 10 codes de récupération hors du téléphone.**
18. [ ] **Muse** teste un refus : connexion avec un autre compte Google. Attendu : « Connexion refusée », sans accès. Le journal de l'admin doit montrer `connexion_refusee`. Comme le consentement est en statut « Test », Google peut bloquer ce compte dès l'écran de consentement : c'est aussi un refus valable.
19. [ ] **Xavier** active le code par e-mail dans « Sécurité », avec le code du moment. Il se déconnecte, se reconnecte, puis clique « Recevoir un code par e-mail ». Le code doit arriver sur `xtrouche@gmail.com` (vérifier les spams) et permettre la connexion.
20. [ ] **Muse** désactive l'ancien code secret Google (étape 8).
21. [ ] Lancer une sauvegarde à la main et vérifier le timer :
    ```sh
    sudo -u xt-blog node server/admin/cli.mjs backup
    systemctl list-timers | grep xaviertrouche
    ```

## Phase 6 — Mise en route de Muse

22. [ ] **Xavier** se connecte une fois à Google dans le navigateur utilisé par Muse. Il ne donne aucun mot de passe à Muse.
23. [ ] **Muse** ouvre `/admin/` et demande le code du moment à Xavier. Le tableau de bord doit lister les 4 brouillons.
24. [ ] **Xavier** valide le contenu du premier article dans le chat. **Muse** complète le brouillon et vérifie qu'il ne reste aucun `[À COMPLÉTER` ni `[NOTE DE TRAVAIL`, puis demande un nouveau code à Xavier et publie.

## Vérifications après mise en ligne

Site public, juste après la bascule nginx (phase 4) :

```sh
for p in / /contact/ /chef-de-projet-it-aix-en-provence/ /realisation/pim-produits /sitemap.xml /robots.txt; do echo "$(curl -s -o /dev/null -w '%{http_code}' https://xaviertrouche.fr$p) $p"; done   # tout en 200
curl -sI https://xaviertrouche.fr/assets/CV_Master.pdf | grep -iE '^HTTP|x-robots'      # 410 + noindex
curl -sI https://xaviertrouche.fr/chef-de-projet-it/ | grep -iE '^HTTP|^location'        # 301 -> /chef-de-projet-it-aix-en-provence/
curl -s https://xaviertrouche.fr/ | grep -o 'linkedin.com/in/[^"]*\|github.com/BakaAsta\|malt.fr/profile/xaviertrouche' | sort -u   # sameAs
curl -s https://xaviertrouche.fr/contact/ | grep -c ProfilePage                          # >= 1
curl -s https://xaviertrouche.fr/sitemap.xml | grep -c '<loc>'                           # 29 (plus les articles publiés)
curl -s https://xaviertrouche.fr/sitemap.xml | grep -c '/admin'                          # 0
curl -s https://xaviertrouche.fr/robots.txt | grep 'Disallow: /admin/'
curl -s -o /dev/null -w '%{http_code}\n' https://xaviertrouche.fr/blog/                  # 404 tant qu'aucun article n'est publié
curl -sI https://xaviertrouche.fr/admin/ | grep -iE '^HTTP|x-robots|content-security'    # 200, noindex, CSP
curl -s https://xaviertrouche.fr/999a4bf03eb8ed8cd7b71fc666622c0c.txt                    # clé IndexNow
```

Après la première publication (phase 6) :

- [ ] `/blog/` et `/blog/<article>/` répondent 200. La page de l'article contient `BlogPosting` et un fil d'Ariane.
- [ ] `/blog/feed.xml` et `sitemap.xml` contiennent l'article.
- [ ] La page liée (étude de cas, expérience ou formation) affiche « Article sur ce sujet ».
- [ ] Le journal de l'admin contient `article_publie`, `mise_en_ligne` et `indexnow` (`"ok":true`). Sinon, une fois le site vérifié en ligne : `sudo -u xt-blog node --env-file=/etc/xaviertrouche-admin.env server/admin/cli.mjs indexnow`.
- [ ] La version publiée est lisible par nginx : `sudo -u www-data cat /var/www/xaviertrouche/current/index.html >/dev/null && echo OK`, et `npm run admin:check` affiche « Installation prête ».
- [ ] Les brouillons restants sont introuvables sur le site, par exemple `/blog/vitiscan-application-android-kotlin/` en 404.
- [ ] Bing Webmaster Tools : soumettre à nouveau le sitemap.

Tests de robustesse, à faire une fois :

- [ ] Dépublier puis republier un article : le site suit à chaque fois.
- [ ] Bouton « Revenir à la version précédente » : la version précédente revient immédiatement.

## Annexe A — Essai local avec les vrais Google et Resend (optionnel, recommandé)

But : valider l'ID et le code secret du client, l'écran de consentement et la clé Resend avant la production, sans toucher au serveur.

1. **Muse** ajoute temporairement l'URI de redirection `http://localhost:8787/admin/auth/google/callback` au client OAuth.
2. **Xavier** renomme dans `.env.local` (fichier ignoré par Git) `OAUTH_CLIENT_ID` en `GOOGLE_CLIENT_ID` et `OAUTH_CLIENT_SECRET` en `GOOGLE_CLIENT_SECRET`.
3. **Xavier** lance le service, sur le poste de développement :
   ```sh
   ADMIN_PUBLIC_ORIGIN=http://localhost:8787 ADMIN_COOKIE_SECURE=0 ADMIN_TRUST_PROXY=0 \
   ADMIN_ALLOWED_EMAILS=xtrouche@gmail.com ADMIN_ENCRYPTION_KEY=$(node server/admin/cli.mjs generate-key) \
   ADMIN_DATA_DIR=/tmp/xt-admin-essai/data ADMIN_RELEASES_DIR=/tmp/xt-admin-essai/releases ADMIN_CURRENT_LINK=/tmp/xt-admin-essai/current \
   ADMIN_ALLOW_ROOT=1 node --env-file=.env.local server/admin/main.mjs
   ```

   `ADMIN_ALLOW_ROOT=1` n'est utile que si le poste de développement est utilisé en root, et seulement pour cet essai dans `/tmp`. Ne jamais le mettre sur le serveur.

   ```sh
   ```
4. Ouvrir `http://localhost:8787/admin/` et dérouler le parcours :
   - connexion Google ;
   - enrôlement d'une entrée Authenticator « essai », à supprimer ensuite ;
   - activation du code par e-mail et réception sur `xtrouche@gmail.com` ;
   - publication d'un brouillon de test. La version est construite dans `/tmp`, la production n'est pas touchée.
5. Arrêter le service, supprimer `/tmp/xt-admin-essai` et l'entrée Authenticator « essai ». **Muse** retire l'URI `localhost` du client OAuth.

## Annexe B — Correctif du 21 décembre 2026 (session expirée, erreur interne à la publication)

À appliquer sur le serveur **après le feu vert de Xavier** et la fusion de la branche `fix/admin-session-publication` dans `main`.

1. [ ] Diagnostic en lecture seule (pour le rapport) :
   ```sh
   journalctl -u xaviertrouche-admin -n 100 --no-pager
   ls -ld /var/www/xaviertrouche/releases /var/www/xaviertrouche/current /var/lib/xaviertrouche-blog /var/www/xaviertrouche/node_modules/.vite /var/www/xaviertrouche/node_modules/.vite-temp
   ls -l /var/lib/xaviertrouche-blog/
   ```
2. [ ] Mettre à jour le code :
   ```sh
   cd /var/www/xaviertrouche
   sudo -u xt-blog git pull --ff-only
   sudo -u xt-blog npm ci
   ```
3. [ ] Remettre les droits d'aplomb (commande de la section « Droits » de `admin-en-ligne.md`), puis lancer `sudo -u xt-blog npm run admin:check`. Il doit afficher « Installation prête ».
4. [ ] Reconstruire avec le nouveau code : `sudo -u xt-blog npm run deploy`.
5. [ ] Redémarrer le service : `sudo systemctl restart xaviertrouche-admin`. C'est la dernière fois que ce redémarrage déconnecte : les sessions sont désormais conservées.
6. [ ] **Xavier** se reconnecte, vérifie qu'aucun encadré rouge n'apparaît sur le tableau de bord, puis publie le brouillon `simgame-p1-cadrer-avant-de-coder` avec un code du moment.
7. [ ] Vérifier `/blog/`, l'article, `/blog/feed.xml`, et les liens retour sur `/realisation/simulation-pmo` et `/experience/simgame-g4`.
