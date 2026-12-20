import { Link, useLocation } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { blogPosts } from '@/data/blog';
import { formatBlogDate, postsRelatedTo } from '@/lib/blogFormat';

// Lien retour vers les articles publiés qui parlent de cette page (projet, expérience, formation, application).
// Rien n'est affiché tant qu'aucun article publié n'y est rattaché.
export const RelatedArticles = () => {
  const { pathname } = useLocation();
  const posts = postsRelatedTo(blogPosts, pathname);
  if (!posts.length) return null;
  return (
    <section aria-labelledby="articles-lies" className="section-container max-w-4xl mt-10">
      <div className="card-soft p-6 sm:p-8">
        <h2 id="articles-lies" className="text-xl mb-4">{posts.length > 1 ? 'Articles sur ce sujet' : 'Article sur ce sujet'}</h2>
        <ul className="space-y-3">
          {posts.map(post => (
            <li key={post.path}>
              <Link to={post.path} className="inline-flex items-center gap-2 text-primary font-semibold hover:underline underline-offset-4">{post.title}<ArrowRight className="w-4 h-4" aria-hidden="true" /></Link>
              <time dateTime={post.date} className="block text-sm text-muted-foreground">{formatBlogDate(post.date)}</time>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};
