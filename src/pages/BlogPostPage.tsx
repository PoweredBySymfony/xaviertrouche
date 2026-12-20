import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { blogPosts } from '@/data/blog';
import { formatBlogDate } from '@/lib/blogFormat';
import NotFound from './NotFound';

export const BlogPostPage = () => {
  const { slug } = useParams();
  const post = blogPosts.find(item => item.slug === slug);
  if (!post) return <NotFound />;
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main id="main" tabIndex={-1} className="pt-32 pb-24 outline-none">
        <article className="section-container max-w-4xl">
          <Link to="/blog/" className="inline-flex items-center gap-2 h-10 px-4 mb-8 rounded-full border border-border bg-card text-sm font-medium hover:border-primary hover:text-primary"><ArrowLeft className="h-4 w-4" aria-hidden="true" /> Tous les articles</Link>
          <header className="mb-8 rounded-[2rem] p-7 sm:p-9 bg-pilot-soft">
            <time dateTime={post.date} className="text-sm font-semibold text-pilot">{formatBlogDate(post.date)}</time>
            <h1 className="text-3xl sm:text-4xl mt-4">{post.title}</h1>
          </header>
          <div className="card-soft p-6 sm:p-8 prose prose-slate dark:prose-invert max-w-none" dangerouslySetInnerHTML={{ __html: post.html }} />
          <nav aria-label="Contenus liés" className="card-soft p-6 sm:p-8 mt-6">
            <h2 className="text-xl mb-4">En lien avec cet article</h2>
            <ul className="space-y-3">
              {post.related.map(item => (
                <li key={item.key}><Link to={item.path} className="inline-flex items-center gap-2 text-primary font-semibold hover:underline underline-offset-4">{item.label}<ArrowRight className="w-4 h-4" aria-hidden="true" /></Link></li>
              ))}
            </ul>
          </nav>
        </article>
      </main>
      <Footer />
    </div>
  );
};
