import { useEffect } from 'react';

function setMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  const previous = el?.getAttribute('content');
  const created = !el;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
  const element = el;
  return () => {
    if (created) element.remove();
    else if (previous === null || previous === undefined) element.removeAttribute('content');
    else element.setAttribute('content', previous);
  };
}

/** Unique title, description and Open Graph tags for platform pages. */
export function usePlatformMeta(title: string, description: string) {
  useEffect(() => {
    const full = `${title} | Multiverse Engine`;
    const previousTitle = document.title;
    document.title = full;
    const restore = [
      setMeta('name', 'description', description),
      setMeta('property', 'og:title', full),
      setMeta('property', 'og:description', description),
      setMeta('property', 'og:type', 'article'),
      setMeta('name', 'twitter:title', full),
      setMeta('name', 'twitter:description', description),
    ];
    const fragment = window.location.hash.slice(1);
    const target = fragment ? document.getElementById(fragment) : null;
    if (target) target.scrollIntoView({ block: 'start', behavior: 'instant' });
    else window.scrollTo({ top: 0, behavior: 'instant' });
    return () => {
      document.title = previousTitle;
      restore.reverse().forEach(reset => reset());
    };
  }, [title, description]);
}
