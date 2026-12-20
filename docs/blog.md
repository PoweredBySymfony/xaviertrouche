# Articles du blog

Chaque article est rattaché à au moins une étude de cas, une expérience, une formation, un projet du BUT ou une application du portfolio. Il n'est publié qu'après validation par Xavier.

## Admin en ligne (flux de référence)

La publication de référence se fait depuis l'admin en ligne, `https://xaviertrouche.fr/admin/` : connexion Google réservée, code Authenticator, reconstruction et mise en ligne automatiques. Les articles y sont stockés hors du dépôt (`BLOG_DIR`). Voir [admin-en-ligne.md](admin-en-ligne.md). Les mêmes règles de format s'appliquent, avec en plus une image de couverture et une catégorie, toutes deux optionnelles.

## Rédiger et valider avec l'admin locale (développement)

1. Lancer `npm run dev`, puis ouvrir `http://localhost:8080/admin/blog`.
2. « Nouvel article » : adresse (`mon-sujet` donne `/blog/mon-sujet/`), titre, meta description (140 à 160 caractères), date, contenus liés et texte en Markdown. « Enregistrer le brouillon » écrit `content/blog/drafts/mon-sujet.md`.
3. Relire l'aperçu. Pour publier, Xavier coche la case de validation puis « Valider et publier » : le fichier passe dans `content/blog/` avec la date de validation (`validated`).
4. Commiter, pousser, puis sur le serveur `npm run build` et `npm test` : l'article, la page `/blog/`, le pied de page et le sitemap sont générés.

Modifier un article publié le fait repasser en brouillon : il doit être revalidé. « Retirer de la publication » le remet aussi en brouillon.

L'admin et son API (`/__blog-admin/api/posts`) n'existent qu'avec le serveur de développement : rien n'est déployé. L'API refuse les requêtes qui ne viennent pas de la machine locale (`localhost`) ou de la page d'admin elle-même.

## Ce qui est généré pour un article publié

- Page `/blog/mon-sujet/` : fil d'Ariane, catégorie (Projet, Expérience ou Formation, d'après le premier contenu lié), date, temps de lecture, auteur, liens vers les contenus liés, CV et contact.
- Balises : canonical, Open Graph `article` (dates de publication et de modification), Twitter Card, JSON-LD `BlogPosting` dont l'auteur est la `Person` Xavier Trouche (mêmes `sameAs` LinkedIn, GitHub, Malt que l'accueil) et `BreadcrumbList`.
- Lien retour « Article sur ce sujet » sur chaque page liée (étude de cas, expérience, formation, projet, application).
- Page `/blog/`, flux RSS `/blog/feed.xml` (déclaré dans le `<head>` de toutes les pages) et entrée du sitemap avec `lastmod` = date de validation : rien de tout cela n'existe avant le premier article publié.

## Règles vérifiées au build

- Le site lit les articles publiés par le module virtuel `virtual:blog-posts` (`scripts/blog-source.mjs`) : fichiers `*.md` à la racine de `BLOG_DIR`, ou de `content/blog` par défaut. Seules les couvertures des articles publiés sont copiées dans `/blog/img/`.
- Les brouillons (`content/blog/drafts/`) ne sont jamais importés : ils n'apparaissent ni sur le site, ni dans le JavaScript, ni dans le sitemap. Le dépôt étant public, ils sont ignorés par Git (`.gitignore`) : ils restent sur la machine de Xavier, seul l'article validé (`content/blog/*.md`) est commité. `npm test` échoue si un brouillon est suivi par Git.
- Les brouillons préparés contiennent des repères `[NOTE DE TRAVAIL]` et `[À COMPLÉTER …]` : tant qu'il en reste un, la publication est refusée.
- Titre de 90 caractères au plus (la page affiche « Titre | Xavier Trouche »).
- Un fichier de `content/blog/` sans `validated` fait échouer le build.
- `related` : liste de clés `type:slug` séparées par des virgules, parmi `realisation:`, `experience:`, `formation:`, `project:` et `app:` (liste complète dans l'admin, définie dans `src/lib/blogFormat.ts` ; formations dans `src/data/formations.ts`).
- Pas de H1 dans le texte (le titre est le H1), sections en `##`, pas de HTML brut, liens commençant par `/`, `#`, `https:`, `http:` ou `mailto:`.

Format d'un article publié :

```markdown
---
title: Titre de l'article
description: Description de 140 à 160 caractères.
date: 2027-01-15
related: realisation:certificats-reseau, formation:cycle-ingenieur-g4
validated: 2027-01-16
---

Introduction.

## Première section

Texte de l'article.
```
