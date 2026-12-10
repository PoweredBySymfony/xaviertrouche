# Articles du blog

Aucun article n'est publié tant qu'aucun fichier `.md` ne se trouve dans `content/blog/`. Chaque article validé par Xavier est un fichier dont le nom devient l'URL : `mon-sujet.md` donne `/blog/mon-sujet/`.

Format attendu (adapter la description pour qu'elle fasse entre 140 et 160 caractères) :

```markdown
---
title: Titre de l'article
description: Description de l'article.
date: 2027-01-15
---

Introduction.

## Première section

Texte de l'article.
```

Ne pas mettre de H1 dans le texte : le titre du document est le H1. Utiliser `##` pour les sections. Les liens doivent commencer par `/`, `#`, `https:`, `http:` ou `mailto:`. Le HTML brut est interdit.

Au build, les articles sont intégrés aux routes, au pied de page, aux métadonnées et au sitemap. Faire une relecture avant de les ajouter au dépôt, puis lancer `npm run build` et `npm test`.
