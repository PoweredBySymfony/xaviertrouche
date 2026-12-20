import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { blogPosts } from '@/data/blog';
import { blogCategory, formatBlogDate } from '@/lib/blogFormat';
import NotFound from './NotFound';

export const BlogIndexPage = () => {
  if (!blogPosts.length) return <NotFound />;
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main id="main" tabIndex={-1} className="pt-32 pb-24 outline-none">
        <div className="section-container max-w-4xl">
          <Link to="/" className="inline-flex items-center gap-2 h-10 px-4 mb-8 rounded-full border border-border bg-card text-sm font-medium hover:border-primary hover:text-primary"><ArrowLeft className="h-4 w-4" aria-hidden="true" /> Retour à l'accueil</Link>
          <header className="mb-8 rounded-[2rem] p-7 sm:p-9 bg-pilot-soft">
            <h1 className="text-3xl sm:text-4xl">Blog de Xavier Trouche, chef de projet IT en Provence</h1>
          </header>
          <ul className="space-y-4">
            {blogPosts.map(post => (
              <li key={post.path} className="card-soft p-6">
                <p className="text-sm font-semibold text-pilot"><span>{blogCategory(post)}</span> · <time dateTime={post.date}>{formatBlogDate(post.date)}</time> · <span>{post.readingMinutes} min de lecture</span></p>
                <h2 className="text-xl mt-2"><Link to={post.path} className="hover:text-primary">{post.title}</Link></h2>
                <p className="text-muted-foreground mt-2">{post.description}</p>
                <p className="mt-2 text-sm text-muted-foreground">En lien avec : {post.related.map((item, index) => <span key={item.key}>{index > 0 && ', '}<Link to={item.path} className="text-foreground underline underline-offset-4 hover:text-primary">{item.label}</Link></span>)}</p>
                <Link to={post.path} className="inline-flex items-center gap-2 mt-3 text-primary font-semibold hover:underline underline-offset-4">Lire l'article<ArrowRight className="w-4 h-4" aria-hidden="true" /></Link>
              </li>
            ))}
          </ul>
        </div>
      </main>
      <Footer />
    </div>
  );
};
