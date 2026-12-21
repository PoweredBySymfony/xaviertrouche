import { Link, useParams } from 'react-router-dom';
import { ArrowRight, Download } from 'lucide-react';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { blogPosts } from '@/data/blog';
import { profile } from '@/data/profile';
import { blogCategory, formatBlogDate } from '@/lib/blogFormat';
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
          <nav aria-label="Fil d'Ariane" className="mb-8 text-sm">
            <ol className="flex flex-wrap items-center gap-2 text-muted-foreground">
              <li><Link to="/" className="hover:text-primary hover:underline underline-offset-4">Accueil</Link></li>
              <li aria-hidden="true">/</li>
              <li><Link to="/blog/" className="hover:text-primary hover:underline underline-offset-4">Blog</Link></li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="text-foreground">{post.title}</li>
            </ol>
          </nav>
          <header className="mb-8 rounded-[2rem] p-7 sm:p-9 bg-pilot-soft">
            <p className="text-sm font-semibold text-pilot">
              <span>{blogCategory(post)}</span> · <time dateTime={post.date}>{formatBlogDate(post.date)}</time> · <span>{post.readingMinutes} min de lecture</span>
            </p>
            <h1 className="text-3xl sm:text-4xl mt-4">{post.title}</h1>
            <p className="mt-4 text-sm text-muted-foreground">Par <Link to="/" rel="author" className="font-semibold text-foreground hover:text-primary">{profile.name}</Link>, chef de projet IT au profil technique</p>
          </header>
          {post.cover && <img src={post.cover} alt="" width={1200} height={630} className="mb-8 w-full h-auto rounded-[2rem] object-cover aspect-[1200/630]" />}
          <div className="card-soft p-6 sm:p-8 prose prose-slate dark:prose-invert max-w-none" dangerouslySetInnerHTML={{ __html: post.html }} />
          <nav aria-label="Contenus liés" className="card-soft p-6 sm:p-8 mt-6">
            <h2 className="text-xl mb-4">En lien avec cet article</h2>
            <ul className="space-y-3">
              {post.related.map(item => (
                <li key={item.key}><Link to={item.path} className="inline-flex items-center gap-2 text-primary font-semibold hover:underline underline-offset-4">{item.label}<ArrowRight className="w-4 h-4" aria-hidden="true" /></Link></li>
              ))}
            </ul>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href={profile.cvUrl} download className="inline-flex items-center gap-2 h-11 px-5 rounded-full bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90"><Download className="w-4 h-4" aria-hidden="true" /> Télécharger mon CV</a>
              <Link to="/contact/" className="inline-flex items-center gap-2 h-11 px-5 rounded-full border border-border bg-card text-sm font-semibold hover:border-primary hover:text-primary">Me contacter<ArrowRight className="w-4 h-4" aria-hidden="true" /></Link>
            </div>
          </nav>
        </article>
      </main>
      <Footer />
    </div>
  );
};
