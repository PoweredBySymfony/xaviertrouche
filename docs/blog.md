# Articles du blog

Chaque article est rattaché à au moins une étude de cas, une expérience, une formation, un projet du BUT ou une application du portfolio. Il n'est publié qu'après validation par Xavier.

## Rédiger et valider avec l'admin locale

1. Lancer `npm run dev`, puis ouvrir `http://localhost:8080/admin/blog`.
2. « Nouvel article » : adresse (`mon-sujet` donne `/blog/mon-sujet/`), titre, meta description (140 à 160 caractères), date, contenus liés et texte en Markdown. « Enregistrer le brouillon » écrit `content/blog/drafts/mon-sujet.md`.
3. Relire l'aperçu. Pour publier, Xavier coche la case de validation puis « Valider et publier » : le fichier passe dans `content/blog/` avec la date de validation (`validated`).
4. Commiter, pousser, puis sur le serveur `npm run build` et `npm test` : l'article, la page `/blog/`, le pied de page et le sitemap sont générés.

Modifier un article publié le fait repasser en brouillon : il doit être revalidé. « Retirer de la publication » le remet aussi en brouillon.

L'admin et son API (`/__blog-admin/api/posts`) n'existent qu'avec le serveur de développement : rien n'est déployé. L'API refuse les requêtes qui ne viennent pas de la machine locale (`localhost`) ou de la page d'admin elle-même.

## Règles vérifiées au build

- Les brouillons (`content/blog/drafts/`) ne sont jamais importés : ils n'apparaissent ni sur le site, ni dans le JavaScript, ni dans le sitemap. Attention : s'ils sont commités, ils restent visibles dans le dépôt Git.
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
