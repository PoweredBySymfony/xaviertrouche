import { parseBlogPost } from '@/lib/blogFormat';
import publishedSources from 'virtual:blog-posts';

export { parseBlogPost } from '@/lib/blogFormat';
export type { BlogPost } from '@/lib/blogFormat';

// Seuls les articles publiés sont importés (module virtuel de scripts/blog-source.mjs : fichiers *.md
// à la racine de BLOG_DIR, ou de content/blog) : les brouillons restent hors du site et du JavaScript généré.
export const blogPosts = Object.entries(publishedSources).map(([file, source]) => parseBlogPost(file, source)).sort((a, b) => b.date.localeCompare(a.date));
