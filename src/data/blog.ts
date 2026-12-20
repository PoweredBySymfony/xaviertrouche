import { parseBlogPost } from '@/lib/blogFormat';

export { parseBlogPost } from '@/lib/blogFormat';
export type { BlogPost } from '@/lib/blogFormat';

// Seuls les articles publiés (content/blog/*.md) sont importés : les brouillons de
// content/blog/drafts/ restent hors du site et du JavaScript généré.
const files = import.meta.glob('/content/blog/*.md', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
export const blogPosts = Object.entries(files).map(([file, source]) => parseBlogPost(file, source)).sort((a, b) => b.date.localeCompare(a.date));
