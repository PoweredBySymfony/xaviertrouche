import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { relatedOptions, relatedTypes, SLUG_PATTERN, type RelatedLink } from '@/lib/blogFormat';

// Admin locale du blog, disponible uniquement avec `npm run dev` (absente du build).
const API = '/__blog-admin/api/posts';

type Summary = { slug: string; status: 'draft' | 'published'; title: string; date: string | null; validated: string | null; error: string | null };
type Details = { slug: string; status: 'draft' | 'published'; fields: Record<string, string>; body: string; html: string | null; error: string | null };
type Form = { slug: string; title: string; description: string; date: string; related: string[]; body: string };

const emptyForm = (): Form => ({ slug: '', title: '', description: '', date: new Date().toISOString().slice(0, 10), related: [], body: '' });

async function call<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const response = await fetch(API + path, { method, headers: body === undefined ? undefined : { 'Content-Type': 'application/json' }, body: body === undefined ? undefined : JSON.stringify(body) });
  const payload = await response.json();
  if (!response.ok) throw new Error(payload.error ?? `Erreur ${response.status}`);
  return payload as T;
}

const input = 'w-full rounded-xl border border-border bg-card px-3 py-2 text-sm';
const button = 'inline-flex items-center h-10 px-4 rounded-full text-sm font-semibold disabled:opacity-50';

export default function BlogAdminPage() {
  const [posts, setPosts] = useState<Summary[]>([]);
  const [current, setCurrent] = useState<Details | null>(null);
  const [form, setForm] = useState<Form>(emptyForm);
  const [approved, setApproved] = useState(false);
  const [message, setMessage] = useState<{ tone: 'ok' | 'error'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const refresh = useCallback(() => call<{ posts: Summary[] }>('/').then(data => setPosts(data.posts)), []);
  useEffect(() => { refresh().catch(error => setMessage({ tone: 'error', text: error.message })); }, [refresh]);

  const groups = useMemo(() => Object.entries(relatedTypes).map(([type, label]) => ({ type, label, options: relatedOptions.filter(option => option.type === type) })), []);

  const open = async (slug: string) => {
    const details = await call<Details>(`/${slug}`);
    setCurrent(details);
    setApproved(false);
    setMessage(details.error ? { tone: 'error', text: details.error } : null);
    setForm({ slug, title: details.fields.title ?? '', description: details.fields.description ?? '', date: details.fields.date ?? '', related: (details.fields.related ?? '').split(',').map(key => key.trim()).filter(Boolean), body: details.body.trim() });
  };

  const run = async (action: () => Promise<Details>, success: string) => {
    setBusy(true);
    try {
      const details = await action();
      setCurrent(details);
      setApproved(false);
      setMessage({ tone: 'ok', text: success });
      await refresh();
    } catch (error) {
      setMessage({ tone: 'error', text: (error as Error).message });
    } finally {
      setBusy(false);
    }
  };

  const save = () => {
    const { slug, ...payload } = form;
    return run(() => current ? call<Details>(`/${current.slug}`, 'PUT', payload) : call<Details>(`/${slug}`, 'POST', payload),
      current?.status === 'published' ? 'Article modifié : il repasse en brouillon et devra être revalidé.' : 'Brouillon enregistré.');
  };
  const toggle = (key: string) => setForm(previous => ({ ...previous, related: previous.related.includes(key) ? previous.related.filter(item => item !== key) : [...previous.related, key] }));
  const field = (name: keyof Omit<Form, 'related'>) => ({ value: form[name], onChange: (event: { target: { value: string } }) => setForm(previous => ({ ...previous, [name]: event.target.value })) });
  const length = form.description.length;

  return (
    <main className="section-container py-12 max-w-6xl">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <h1 className="text-3xl">Admin du blog (local)</h1>
        <Link to="/" className="text-sm text-primary font-semibold">Retour au site</Link>
      </div>
      <p className="text-sm text-muted-foreground mb-8">
        Les brouillons sont enregistrés dans <code>content/blog/drafts/</code> et ne sont jamais publiés.
        Après validation, l'article passe dans <code>content/blog/</code> : il sera en ligne après commit, <code>npm run build</code> et déploiement, avec son entrée au sitemap.
      </p>
      {message && <p role="status" className={`mb-6 rounded-xl px-4 py-3 text-sm ${message.tone === 'ok' ? 'bg-dev-soft text-dev' : 'bg-red-100 text-red-800'}`}>{message.text}</p>}
      <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
        <aside>
          <button type="button" className={`${button} bg-primary text-primary-foreground mb-4`} onClick={() => { setCurrent(null); setForm(emptyForm()); setMessage(null); }}>Nouvel article</button>
          <ul className="space-y-2">
            {posts.map(post => (
              <li key={post.slug}>
                <button type="button" onClick={() => open(post.slug)} className={`w-full text-left card-soft p-3 ${current?.slug === post.slug ? 'ring-2 ring-primary' : ''}`}>
                  <span className="block text-sm font-semibold">{post.title}</span>
                  <span className="block text-xs text-muted-foreground">
                    {post.status === 'published' ? `Publié · validé le ${post.validated}` : 'Brouillon'}{post.error ? ' · à corriger' : ''}
                  </span>
                </button>
              </li>
            ))}
            {!posts.length && <li className="text-sm text-muted-foreground">Aucun article.</li>}
          </ul>
        </aside>
        <section className="space-y-5">
          <h2 className="text-xl">{current ? `${current.status === 'published' ? 'Article publié' : 'Brouillon'} : /blog/${current.slug}/` : 'Nouveau brouillon'}</h2>
          <label className="block text-sm font-medium">Adresse (/blog/…/)
            <input className={input} {...field('slug')} disabled={!!current} placeholder="mon-sujet" aria-invalid={!!form.slug && !SLUG_PATTERN.test(form.slug)} />
          </label>
          <label className="block text-sm font-medium">Titre<input className={input} {...field('title')} /></label>
          <label className="block text-sm font-medium">Meta description <span className={length >= 140 && length <= 160 ? 'text-dev' : 'text-muted-foreground'}>({length} / 140 à 160 caractères)</span>
            <textarea className={input} rows={2} {...field('description')} />
          </label>
          <label className="block text-sm font-medium">Date<input type="date" className={input} {...field('date')} /></label>
          <fieldset className="card-soft p-4">
            <legend className="text-sm font-medium px-1">En lien avec (au moins un projet, une expérience ou une formation)</legend>
            <div className="grid gap-4 sm:grid-cols-2">
              {groups.map(group => (
                <div key={group.type}>
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">{group.label}</p>
                  {group.options.map((option: RelatedLink) => (
                    <label key={option.key} className="flex items-start gap-2 text-sm py-0.5">
                      <input type="checkbox" checked={form.related.includes(option.key)} onChange={() => toggle(option.key)} className="mt-1" />
                      {option.label}
                    </label>
                  ))}
                </div>
              ))}
            </div>
          </fieldset>
          <label className="block text-sm font-medium">Texte (Markdown, sections en ##, sans HTML)
            <textarea className={`${input} font-mono`} rows={16} {...field('body')} />
          </label>
          <button type="button" disabled={busy} onClick={save} className={`${button} bg-primary text-primary-foreground`}>Enregistrer le brouillon</button>

          {current?.html && <div className="card-soft p-6 prose prose-slate dark:prose-invert max-w-none"><p className="text-xs uppercase tracking-wider">Aperçu de la version enregistrée</p><div dangerouslySetInnerHTML={{ __html: current.html }} /></div>}

          {current?.status === 'draft' && (
            <div className="card-soft p-6 space-y-4">
              <h2 className="text-xl">Validation avant publication</h2>
              <label className="flex items-start gap-2 text-sm">
                <input type="checkbox" checked={approved} onChange={event => setApproved(event.target.checked)} className="mt-1" />
                Je suis Xavier Trouche, j'ai relu cet article enregistré et je valide sa publication.
              </label>
              <button type="button" disabled={!approved || busy} onClick={() => run(() => call<Details>(`/${current.slug}/publish`, 'POST', { approvedBy: 'Xavier Trouche' }), 'Article validé et publié dans content/blog/. Commitez puis lancez le build pour le mettre en ligne.')} className={`${button} bg-navy text-navy-foreground`}>Valider et publier</button>
            </div>
          )}
          {current?.status === 'published' && (
            <button type="button" disabled={busy} onClick={() => run(() => call<Details>(`/${current.slug}/unpublish`, 'POST', {}), "Article retiré : il est de nouveau un brouillon.")} className={`${button} border border-border`}>Retirer de la publication</button>
          )}
        </section>
      </div>
    </main>
  );
}
