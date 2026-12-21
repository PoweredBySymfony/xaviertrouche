# Admin du blog en ligne

Back-office à l'adresse `https://xaviertrouche.fr/admin/`. Xavier, ou Muse avec le code Authenticator que Xavier lui donne, y crée un article, le lie à un contenu du portfolio et le publie. Le site statique est reconstruit et mis en ligne automatiquement, sans manipulation sur le serveur.

> **Statut : codé et testé en local, non déployé.** Rien ne doit être installé en production sans le feu vert explicite de Xavier. Avant la mise en production, plusieurs points restent à trancher : sudo, utilisateur `xt-blog`, Node 22 installé pour tout le système, racine nginx vers `current`, `location /admin/`, accès HTTPS sortant vers Google et Resend.

## Architecture et choix

**Reconstruction automatique à chaque publication** (option validée par Xavier le 20 décembre 2026).

- Les articles sont des fichiers Markdown stockés hors du dépôt. Le site reste 100 % statique et prérendu, avec le même rendu et les mêmes règles SEO que le build habituel. Le build prend environ 5 secondes.
- Rendre le blog dynamique aurait obligé à réécrire le pied de page (présent sur toutes les pages), les liens « Article sur ce sujet », le sitemap, le RSS et le prérendu. Il aurait aussi fallu maintenir deux façons de produire le rendu. La reconstruction est plus simple et plus robuste.
- Le service d'admin est une petite application Node 22 (`server/admin/`). Il écoute uniquement sur `127.0.0.1:8787` et nginx lui transmet `/admin/`. Ses pages sont en HTML rendu côté serveur, sans JavaScript, sous une CSP stricte. Le code de l'admin n'entre donc jamais dans le JavaScript public.
- Il n'ajoute que deux dépendances, sans dépendances transitives : `jose` pour vérifier les jetons Google et `qrcode-generator` pour le QR code. Le TOTP, le chiffrement et le hachage utilisent `node:crypto`.

### Publication d'un article

1. Le service valide l'article :
   - au moins un contenu lié (étude de cas, expérience, formation, projet du BUT ou application) ;
   - aucun repère `[À COMPLÉTER` ni `[NOTE DE TRAVAIL` ;
   - description de 140 à 160 caractères et titre de 90 caractères au plus ;
   - pas de H1 ni de HTML dans le texte, liens sûrs uniquement.
2. Une nouvelle version du site est construite dans `releases/<date>/` : `vite build` avec `BLOG_DIR`, puis le prérendu.
3. `scripts/test-seo.mjs` vérifie cette version :
   - métadonnées, JSON-LD et `sameAs` ;
   - sitemap, RSS et robots ;
   - aucun brouillon présent dans le HTML, le JS ou le XML ;
   - ancien CV en 410 et redirections 301.
4. Si tout passe, la version est remise en 755 (dossiers) / 644 (fichiers), puis contrôlée comme la verrait nginx (`www-data`, ni propriétaire ni du groupe). Si un fichier ou un dossier du chemin reste illisible, la bascule est refusée avec le chemin en cause. Le service tourne avec `UMask=0027` pour garder ses données privées : sans cette étape, la version sortait en 750/640 et tout le site répondait 404 (incident du 21 décembre 2026). Le retour arrière applique la même correction à la version remise en ligne.
5. Le lien `current` (racine nginx) bascule d'un coup vers la nouvelle version : `rename(2)` est atomique, il n'y a donc pas de coupure.
6. En cas d'échec, l'article retrouve son état d'avant et le site en ligne ne change pas. L'erreur s'affiche dans l'admin.
7. Les 5 dernières versions sont gardées, ce qui permet un retour arrière immédiat depuis le tableau de bord.
8. IndexNow est prévenu en arrière-plan (`ADMIN_INDEXNOW=1`), seulement après vérification publique : l'accueil doit répondre 200 et la clé être servie (6 essais espacés de 10 s). Sinon rien n'est envoyé, la cause va au journal (`indexnow`) et l'envoi se relance à la main : `sudo -u xt-blog node --env-file=/etc/xaviertrouche-admin.env server/admin/cli.mjs indexnow`.

`/blog/` n'existe qu'à partir du premier article publié. Dépublier le dernier article fait disparaître `/blog/`, le RSS et les liens du pied de page.

Un article publié reste en ligne tel quel pendant qu'on prépare ses modifications (statut « Publié · modifications non publiées »). Les modifications ne le remplacent qu'à la publication suivante.

## Où vivent les données et les secrets

Rien de ce qui suit n'est dans le dépôt Git.

| Élément | Emplacement | Pourquoi |
|---|---|---|
| Articles publiés | `/var/lib/xaviertrouche-blog/posts/*.md` | Fichiers lisibles, lus par le build via `BLOG_DIR`. |
| Brouillons | `/var/lib/xaviertrouche-blog/posts/drafts/*.md` | Jamais lus par le build : jamais visibles publiquement. |
| Couvertures | `/var/lib/xaviertrouche-blog/posts/img/` | Seules celles des articles publiés sont copiées dans `/blog/img/`. |
| Comptes et 2FA | `/var/lib/xaviertrouche-blog/state.json` (600) | Voir le détail ci-dessous. |
| Journal | `/var/lib/xaviertrouche-blog/audit.log` (600, JSONL) | Connexions, refus, codes, publications, mises en ligne. Les 200 derniers évènements sont visibles dans l'admin. |
| Sessions | `/var/lib/xaviertrouche-blog/sessions.json` (600) | Seulement l'empreinte SHA-256 de chaque jeton, jamais le jeton. Un redémarrage du service ne déconnecte plus. Les étapes intermédiaires (code 2FA, enrôlement) restent en mémoire. |
| Secrets | `/etc/xaviertrouche-admin.env` (root:xt-blog, 640) | Client Google, clé de chiffrement, clé API Resend. Modèle : `deploy/admin.env.example`. |
| Sauvegardes | `/var/lib/xaviertrouche-blog/backups/` | Archives tar.gz quotidiennes, 30 gardées. |

`state.json` contient :
- l'identifiant Google stable (`sub`) ;
- le secret Authenticator chiffré en AES-256-GCM, avec une clé qui n'existe que dans le fichier d'environnement ;
- les codes de récupération, hachés avec scrypt ;
- le réglage du code de secours par e-mail.

**Fichiers protégés plutôt que SQLite** :
- Il n'y a qu'un compte et quelques écritures par jour.
- Les fichiers s'écrivent de façon atomique, se sauvegardent avec un simple `tar` et se lisent sans outil.
- Le build lit déjà des fichiers Markdown.
- SQLite demanderait soit `better-sqlite3`, un module natif bloqué par `ignore-scripts=true`, soit `node:sqlite`, encore expérimental dans Node 22. Ce serait un risque d'exploitation sans bénéfice ici.

## Sécurité

- **Google OAuth** :
  - flux « code » avec PKCE, `state` et `nonce` ;
  - le serveur vérifie la signature (clés Google), l'émetteur, l'audience (le client du site), l'expiration et `email_verified` ;
  - l'adresse doit figurer dans `ADMIN_ALLOWED_EMAILS` ;
  - l'identifiant `sub` est fixé à la première connexion, puis exigé ;
  - tout autre compte voit « Connexion refusée », sans session ni information, et le refus est journalisé ;
  - aucun Google Workspace n'est nécessaire : l'écran de consentement est de type « External ».
- **Authenticator (TOTP)** :
  - obligatoire dès la première connexion : QR code, confirmation par un premier code, puis 10 codes de récupération à usage unique, affichés une seule fois ;
  - fenêtre de ±30 secondes, et un code déjà utilisé est refusé.
- **Code du moment pour toute action sensible** : publier, dépublier, supprimer (après saisie de l'adresse de l'article), revenir en arrière, réenrôler ou désactiver la 2FA, activer ou désactiver le code par e-mail.
- **Limitation de débit** :
  - 5 codes faux par compte entraînent un blocage de 15 minutes, et l'IP est limitée à 10 codes faux en 15 minutes ;
  - 20 départs vers Google en 10 minutes et 300 requêtes par minute, par IP ;
  - 3 envois d'e-mail par heure.
- **Sessions** :
  - cookie `__Host-xt_admin` HttpOnly, Secure, SameSite=Lax. Avec Strict, ouvrir l'admin depuis un lien externe (chat, e-mail…) arrivait sans cookie et ressemblait à une session expirée. Les écritures restent protégées par le jeton CSRF et le contrôle d'origine ;
  - 8 h d'inactivité tolérée, 24 h au maximum. Publier, dépublier, supprimer ou modifier la 2FA demandent toujours le code Authenticator du moment ;
  - « Session expirée » n'est affiché que si une session existait vraiment ; sans cookie, la page de connexion s'affiche simplement ;
  - nouveau jeton à chaque étape franchie ;
  - le flux Google utilise un cookie séparé `__Host-xt_oauth` en SameSite=Lax, valable 10 minutes.
- **CSRF** : jeton de session sur chaque formulaire, contrôle de `Origin` et de `Sec-Fetch-Site`.
- **En-têtes** :
  - CSP `default-src 'none'`, sans script ;
  - `X-Robots-Tag: noindex`, HSTS, `frame-ancestors 'none'` ;
  - `Referrer-Policy: same-origin` (aucun référent vers les autres sites, dont Google) et `Cache-Control: no-store`.
- **Indexation** : `/admin/` est en `noindex` (en-tête et balise), absent du sitemap et en `Disallow` dans `robots.txt`. `npm test` vérifie ces trois points.
- **Code de secours par e-mail** (Resend, choisi par Xavier le 20 décembre 2026) :
  - désactivé par défaut ;
  - s'active depuis « Sécurité » avec le code du moment, uniquement si `RESEND_API_KEY` est configurée ;
  - code à 8 chiffres valable 10 minutes, usage unique, haché sur disque ;
  - envoyé seulement à l'adresse Google qui vient d'être vérifiée, donc autorisée ;
  - envois limités et journalisés.

## Autoriser ou retirer un compte

1. Modifier `ADMIN_ALLOWED_EMAILS` dans `/etc/xaviertrouche-admin.env`. Pour plusieurs adresses, les séparer par des virgules.
2. `sudo systemctl restart xaviertrouche-admin` : au redémarrage, les sessions d'une adresse retirée sont supprimées, son accès est donc coupé immédiatement. Les sessions des adresses toujours autorisées sont conservées.

Un nouveau compte autorisé enrôle son Authenticator à sa première connexion.

## Comment Muse se connecte

Ce mode a été validé par Xavier le 20 décembre 2026.

1. Xavier se connecte une fois à Google dans le navigateur utilisé par Muse. **Aucun mot de passe Google n'est donné à Muse.**
2. Muse ouvre `/admin/`, clique « Se connecter avec Google » (le compte est déjà connecté), puis demande à Xavier son **code Authenticator du moment** pour ouvrir la session.
3. Muse crée ou modifie l'article dans le formulaire, choisit le contenu lié, puis enregistre le brouillon.
4. Pour publier, Muse demande à Xavier un nouveau code du moment, qui vaut validation. Il le saisit dans le formulaire « Publier ».
5. Muse ne conserve aucun code. Chaque code ne sert qu'une fois et expire en 30 secondes environ.

Les formulaires sont du HTML simple, sans JavaScript : ils se pilotent comme n'importe quelle page. Xavier se connecte de la même façon depuis son propre navigateur.

## Mise en production (après feu vert de Xavier)

### 1. Google Cloud Console (gratuit)

Muse crée le projet et le client OAuth pour `xtrouche@gmail.com`. Le code secret du client va directement dans `/etc/xaviertrouche-admin.env`, jamais dans le chat ni dans Git.


1. Créer un projet, puis configurer l'écran de consentement :
   - type « External » ;
   - nom de l'application ;
   - e-mail de contact ;
   - champs d'application `openid` et `email` uniquement.

   Le statut « Test » avec Xavier comme utilisateur test suffit. Le statut « En production » ne demande aucune validation de Google pour ces champs d'application.
2. Créer un identifiant « ID client OAuth », de type Application Web, avec l'URI de redirection `https://xaviertrouche.fr/admin/auth/google/callback`.
3. Copier l'ID client et le code secret dans `/etc/xaviertrouche-admin.env`, jamais ailleurs.

### 2. Resend (code de secours par e-mail)

Muse crée le compte Resend. **Les secrets ne passent ni par le chat ni par Git** : la clé API est copiée directement dans `/etc/xaviertrouche-admin.env` sur le serveur.

**Phase de test, avec l'expéditeur par défaut `onboarding@resend.dev`** :

1. Créer le compte Resend **avec l'adresse `xtrouche@gmail.com`**. L'expéditeur de test de Resend ne livre qu'à l'adresse du compte. Tout autre destinataire est refusé (erreur 403 « You can only send testing emails to your own email address »). Comme l'admin n'envoie qu'à l'adresse autorisée, cela suffit tant que les deux adresses sont identiques.
2. Créer une clé API avec la permission « Sending access » uniquement, puis la mettre dans `RESEND_API_KEY`. Laisser `RESEND_FROM` à sa valeur par défaut.
3. Tester : activer l'option dans « Sécurité », se déconnecter, se reconnecter, puis cliquer « Recevoir un code par e-mail ». Le premier message peut arriver dans les spams. En cas d'échec, la réponse de Resend apparaît dans le journal (`code_email_echec`).

**Avant de compter dessus en production, deux points à valider côté expéditeur et domaine** :

- **Garder l'expéditeur de test** n'est acceptable que si le compte Resend reste au nom de `xtrouche@gmail.com` et que c'est la seule adresse autorisée. Si une autre adresse est ajoutée dans `ADMIN_ALLOWED_EMAILS`, son code de secours ne partira pas. Les messages venant de `resend.dev` sont aussi plus souvent classés en spam.
- **Passer à un domaine personnalisé**, recommandé à terme :
  1. Dans Resend, ajouter un sous-domaine dédié, par exemple `send.xaviertrouche.fr`, pour ne pas toucher aux e-mails du domaine principal.
  2. Ajouter chez le registraire DNS les enregistrements générés par Resend, recopiés à l'identique :
     - DKIM : TXT `resend._domainkey…` ;
     - SPF : MX et TXT.
  3. Attendre le statut « Verified ». C'est souvent fait en 15 minutes, mais cela peut prendre jusqu'à 72 h.
  4. Ajouter un enregistrement DMARC, au minimum `v=DMARC1; p=none;`, sur `_dmarc.xaviertrouche.fr`.
  5. Mettre `RESEND_FROM=Admin xaviertrouche.fr <admin@send.xaviertrouche.fr>`, redémarrer le service, puis refaire l'envoi de test.

  Si le DNS passe par Cloudflare, désactiver le proxy (nuage orange) sur les enregistrements Resend.

### 3. Serveur

À exécuter en root, à adapter avant de lancer. **Le service et les commandes `cli.mjs` qui écrivent (deploy, rollback, backup, restore, reset-2fa) refusent de tourner en root** : lancées en root, elles créeraient des fichiers que `xt-blog` ne pourrait plus modifier. C'est une cause typique d'« Erreur interne » à la publication. Toujours utiliser `sudo -u xt-blog`.

```sh
useradd --system --home /var/lib/xaviertrouche-blog --shell /usr/sbin/nologin xt-blog
install -d -m 700 -o xt-blog -g xt-blog /var/lib/xaviertrouche-blog
chown -R xt-blog:xt-blog /var/www/xaviertrouche           # dépôt, node_modules, releases, lien current
install -m 640 -o root -g xt-blog deploy/admin.env.example /etc/xaviertrouche-admin.env   # puis remplir
sudo -u xt-blog node server/admin/cli.mjs generate-key     # -> ADMIN_ENCRYPTION_KEY
cd /var/www/xaviertrouche && sudo -u xt-blog npm run deploy  # première version + lien current
sudo -u xt-blog npm run admin:check                        # doit afficher « Installation prête »
cp deploy/xaviertrouche-admin.service deploy/xaviertrouche-admin-backup.{service,timer} /etc/systemd/system/
systemctl daemon-reload
systemctl enable --now xaviertrouche-admin xaviertrouche-admin-backup.timer
```

### Droits

L'utilisateur `xt-blog` doit être propriétaire de tout ce que le service lit ou écrit :

| Chemin | Propriétaire, droits | Rôle |
|---|---|---|
| `/var/www/xaviertrouche` (dépôt, `node_modules`) | xt-blog | Le build lit le code ; Git doit appartenir à l'utilisateur qui le lance. |
| `/var/www/xaviertrouche/releases/` | xt-blog | Versions construites, verrou `.deploy.lock`, cache de Vite `releases/.cache/vite`. |
| `/var/www/xaviertrouche/current` | lien symbolique, créé par `npm run deploy` | Jamais un vrai dossier : la bascule serait impossible. |
| `/var/lib/xaviertrouche-blog/` | xt-blog, 700 | Données de l'admin. |
| `state.json`, `audit.log`, `sessions.json` | xt-blog, 600 | Créés par le service lui-même : **ne jamais les créer à la main**, surtout pas en root. |
| `posts/`, `posts/drafts/`, `posts/img/` | xt-blog, 750 et 640 | Articles, brouillons, couvertures. |

Le build et le prérendu n'écrivent plus dans `node_modules` :
- la configuration de Vite est chargée sans fichier temporaire (`--configLoader runner`), donc plus de `node_modules/.vite-temp` ;
- le cache de Vite est dans `releases/.cache/vite` (`VITE_CACHE_DIR`).

Les droits posés à la main sur `node_modules/.vite` et `.vite-temp` ne sont plus nécessaires.

**Vérification** : `sudo -u xt-blog npm run admin:check` contrôle tous ces points :
- droits d'écriture sur les données, le journal, l'état, les versions, le cache et le dossier du lien ;
- `current` est bien un lien ;
- `current/index.html` et toute la version en ligne sont lisibles par un utilisateur autre que `xt-blog` (dossiers traversables jusqu'à la racine, fichiers en lecture pour « autres ») ;
- Vite est installé ;
- Git est utilisable.

Le service fait la même vérification à chaque démarrage. Il écrit le résultat dans `journalctl` et dans le journal de l'admin (`verification_installation`). Un encadré rouge l'affiche sur le tableau de bord tant qu'un problème subsiste.

Pour remettre les droits d'aplomb après une manipulation en root :

```sh
chown -R xt-blog:xt-blog /var/www/xaviertrouche /var/lib/xaviertrouche-blog
chmod 700 /var/lib/xaviertrouche-blog
chmod 600 /var/lib/xaviertrouche-blog/{state.json,audit.log,sessions.json} 2>/dev/null
chmod 755 /var/www/xaviertrouche /var/www/xaviertrouche/releases
chmod -R a+rX /var/www/xaviertrouche/releases/2*   # versions lisibles par nginx
sudo -u xt-blog npm run admin:check
```

Ensuite, dans le bloc `server` HTTPS :
- remplacer `root /var/www/xaviertrouche/dist;` par `root /var/www/xaviertrouche/current;` ;
- ajouter le bloc `location /admin/` de `deploy/nginx-portfolio.conf` ;
- vérifier la configuration avec `nginx -t` (ou `openresty -t`), puis recharger.

Si le serveur filtre le trafic sortant, autoriser HTTPS vers `oauth2.googleapis.com`, `www.googleapis.com`, `api.resend.com` et `api.indexnow.org`.

`ExecStart` doit pointer vers le binaire Node 22 réel (`which node`). S'il est installé avec nvm sous `/root` ou `/home`, l'utilisateur `xt-blog` ne peut pas l'exécuter : installer Node 22 pour tout le système.

### 4. Premier accès

Ouvrir `https://xaviertrouche.fr/admin/`, se connecter avec le compte Google autorisé, scanner le QR code, saisir le premier code, puis **noter les 10 codes de récupération hors du téléphone**.

### Contrôles après mise en production

```sh
curl -sI https://xaviertrouche.fr/admin/ | grep -i x-robots-tag       # noindex
curl -s https://xaviertrouche.fr/robots.txt | grep admin              # Disallow: /admin/
curl -sI https://xaviertrouche.fr/assets/CV_Master.pdf                # toujours 410 + noindex
curl -sI https://xaviertrouche.fr/chef-de-projet-it/                  # toujours 301
journalctl -u xaviertrouche-admin -n 50
```

## Mises à jour du code du site

En production, **`npm run deploy` remplace `npm run build`**, car la racine nginx est `current` et non plus `dist/` :

```sh
cd /var/www/xaviertrouche
sudo -u xt-blog git pull --ff-only
sudo -u xt-blog npm ci
sudo -u xt-blog npm run deploy                  # build + tests + bascule, avec les articles en ligne
sudo systemctl restart xaviertrouche-admin      # recharge les contenus liables (nouvelles études de cas…)
```

Le service et `npm run deploy` ne construisent jamais en même temps : un verrou est posé dans `releases/.deploy.lock`.

## Si une publication échoue

L'admin affiche toujours la cause sur la page de l'article : « La publication a échoué, le site en ligne n'a pas changé. Cause : … ». Exemples de causes :
- une règle de format non respectée ;
- un contrôle SEO en échec ;
- un fichier inaccessible, avec son chemin et le code `EACCES` ;
- `current` qui n'est pas un lien.

L'article reste dans son état d'avant et le code Authenticator utilisé est consommé : il faut attendre le code suivant. Le détail est aussi dans le journal de l'admin (`publication_echec`, `mise_en_ligne_echec`) et dans `journalctl -u xaviertrouche-admin`.

Une fois le site en ligne, le ménage des anciennes versions et IndexNow ne peuvent plus faire échouer la publication. Leurs incidents sont seulement signalés dans le journal (`mise_en_ligne_avertissement`, `indexnow`).

## Sauvegarde et restauration

- **Sauvegarde automatique** : chaque nuit à 3 h 30, le timer `xaviertrouche-admin-backup` archive les articles, les images, `state.json` et le journal dans `/var/lib/xaviertrouche-blog/backups/`. Les 30 dernières archives sont gardées. Pour en lancer une à la main : `sudo -u xt-blog node server/admin/cli.mjs backup`.
- **Copie hors serveur (recommandée)** : récupérer régulièrement la dernière archive, par exemple avec `scp` ou `rsync` depuis le poste de Xavier.
  - Les articles et le journal y sont en clair.
  - Le secret Authenticator y est chiffré, avec une clé qui n'est pas dans l'archive.
  - Si `/etc/xaviertrouche-admin.env` est perdu, la clé de chiffrement l'est aussi. Il faut alors faire un `reset-2fa`, puis réenrôler l'Authenticator.
- **Restauration** (testée par `npm run test:admin`) :

  ```sh
  sudo systemctl stop xaviertrouche-admin
  sudo -u xt-blog node server/admin/cli.mjs restore /var/lib/xaviertrouche-blog/backups/blog-AAAAMMJJ-HHMMSS-xxxx.tar.gz
  sudo systemctl start xaviertrouche-admin
  sudo -u xt-blog npm run deploy
  ```

  L'état actuel est d'abord sauvegardé à part. Une archive dont un chemin sort du dossier de données est refusée.
- **Site seul cassé** : utiliser le bouton « Revenir à la version précédente » du tableau de bord, ou `node server/admin/cli.mjs rollback`.

## Secours : téléphone perdu sans codes de récupération

1. Si le code par e-mail est activé, l'utiliser, puis réenrôler l'Authenticator depuis « Sécurité ».
2. Sinon, il faut un accès SSH au serveur :

   ```sh
   sudo systemctl stop xaviertrouche-admin
   sudo -u xt-blog node server/admin/cli.mjs reset-2fa xtrouche@gmail.com
   sudo systemctl start xaviertrouche-admin
   ```

   `reset-2fa` révoque aussi les sessions enregistrées du compte (`sessions.json`) : aucune session ouverte avant le reset ne survit au redémarrage. À la connexion suivante, l'enrôlement d'un nouvel Authenticator est obligatoire.

## Tests

- `npm test` vérifie :
  - le SEO des 29 pages ou plus ;
  - le format des articles ;
  - le module virtuel (brouillons exclus) ;
  - `robots.txt` et l'absence de l'admin dans le build et dans le sitemap.
- `npm run test:admin` couvre le parcours complet de bout en bout, avec un faux Google, un faux Resend et de vraies mises en ligne dans un dossier temporaire :
  - refus : adresse non autorisée, e-mail non vérifié, mauvaise audience, mauvais émetteur, jeton expiré, signature inconnue, nonce ou state falsifiés, `sub` différent ;
  - 2FA : enrôlement, code expiré refusé, rejeu refusé, codes de récupération à usage unique, blocage après 5 erreurs, code par e-mail, réenrôlement, désactivation ;
  - CSRF et origine ;
  - publication refusée sans liaison ou avec un repère de brouillon ;
  - build en échec : l'article est remis dans son état d'avant ;
  - publication effective : `/blog/`, RSS, sitemap, JSON-LD, lien retour sur la page liée, `og:image` de couverture, aucun brouillon dans le HTML ou le JS ;
  - dépublication propre, retour arrière, suppression ;
  - sauvegarde et restauration, archive malveillante refusée.
- `npm run lint`, `npm run typecheck` et `npm audit` (0 vulnérabilité).

## Limites restantes

- Si un attaquant obtient à la fois le compte Google de Xavier et son téléphone, ou ses codes de récupération, l'admin tombe. La 2FA protège contre le vol du seul mot de passe Google.
- Si le code par e-mail est activé, la boîte Gmail devient un second facteur de secours : un attaquant qui contrôle le compte Google peut aussi lire le code. C'est pourquoi l'option est désactivée par défaut. Ne l'activer que si le compte Google a lui-même une 2FA forte.
- Les limitations de débit sont en mémoire : un redémarrage remet les compteurs à zéro. Une limitation nginx (`limit_req`) peut être ajoutée en complément. Les sessions, elles, survivent au redémarrage.
- Les contenus liables (études de cas, expériences…) sont lus au démarrage du service : le redémarrer après un `git pull` qui en ajoute.
- Les images de couverture sont stockées telles quelles (PNG, JPEG ou WebP vérifiés par leur signature, 3 Mo au plus), sans redimensionnement : un outil natif comme sharp demanderait des scripts d'installation, bloqués par `ignore-scripts`. Envoyer des images déjà optimisées, idéalement 1200 × 630 en WebP.
- L'admin locale (`npm run dev`, `/admin/blog`) reste disponible pour le développement, mais la référence est désormais l'admin en ligne. Les articles du dépôt (`content/blog/*.md`) ne sont plus lus en production, où le build utilise `BLOG_DIR`.
