import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { pages, siteUrl, structuredData } from '@/data/seo';
import { profile } from '@/data/profile';

declare global { interface Window { _paq: (string | number)[][] } }

const PageTracking = () => {
  const { pathname, search } = useLocation();
  useEffect(() => {
    const page = pages.find(p => p.path.replace(/\/$/, '').toLowerCase() === pathname.replace(/\/$/, '').toLowerCase()) ?? (pathname === '/' ? pages[0] : undefined);
    if (page) {
      document.title = page.title;
      document.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.setAttribute('href', siteUrl + page.path);
      for (const [selector, value] of Object.entries({
        'meta[name="description"]': page.description,
        'meta[property="og:title"]': page.title,
        'meta[property="og:description"]': page.description,
        'meta[property="og:url"]': siteUrl + page.path,
        'meta[name="twitter:title"]': page.title,
        'meta[name="twitter:description"]': page.description,
      })) document.querySelector(selector)?.setAttribute('content', value);
      const json = document.getElementById('structured-data');
      if (json) json.textContent = JSON.stringify(structuredData(page));
    }
    window._paq = window._paq || [];
    window._paq.push(['setCustomUrl', siteUrl + pathname + search]);
    window._paq.push(['setDocumentTitle', document.title]);
    window._paq.push(['trackPageView']);
  }, [pathname, search]);

  useEffect(() => {
    const click = (event: MouseEvent) => {
      const link = (event.target as Element).closest('a');
      if (!link) return;
      const href = link.getAttribute('href') || '';
      const action = href === profile.cvUrl ? 'Téléchargement CV' : href === profile.linkedinUrl ? 'Clic LinkedIn' : href.startsWith('mailto:') ? 'Clic e-mail' : null;
      if (action) window._paq.push(['trackEvent', 'Contact', action]);
    };
    document.addEventListener('click', click);
    return () => document.removeEventListener('click', click);
  }, []);
  return null;
};
export default PageTracking;
