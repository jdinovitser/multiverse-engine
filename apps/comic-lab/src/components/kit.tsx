import { useEffect, type ReactNode, type InputHTMLAttributes, type TextareaHTMLAttributes, type SelectHTMLAttributes } from 'react';
import { Link } from 'wouter';
import { cn } from '../lib/utils';

export const CATEGORY_HUE: Record<string, string> = {
  Monster: '148 38% 56%', Hero: '22 88% 60%', Villain: '268 78% 70%', Antihero: '352 62% 64%',
  'Supernatural Being': '196 55% 62%', 'Mysterious Creature': '42 78% 62%', 'Something Else': '310 45% 68%',
};
export const hueFor = (cat: string) => CATEGORY_HUE[cat] ?? CATEGORY_HUE['Something Else'];

export function useSeo(title: string, description: string) {
  useEffect(() => {
    const full = `${title} | Comic Lab`;
    document.title = full;
    const set = (attr: string, key: string, val: string) => {
      let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
      if (!el) { el = document.createElement('meta'); el.setAttribute(attr, key); document.head.appendChild(el); }
      el.content = val;
    };
    set('name', 'description', description); set('property', 'og:title', full); set('property', 'og:description', description);
    set('name', 'twitter:title', full); set('name', 'twitter:description', description);
  }, [title, description]);
}

export function useUnsavedWarning(dirty: boolean) {
  useEffect(() => {
    if (!dirty) return;
    const h = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', h);
    return () => window.removeEventListener('beforeunload', h);
  }, [dirty]);
}

export function PageHeader({ eyebrow, title, children, actions }: { eyebrow: string; title: ReactNode; children?: ReactNode; actions?: ReactNode }) {
  return (
    <header className="rise mb-8 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
      <div className="max-w-2xl">
        <p className="eyebrow mb-3" style={{ color: 'hsl(var(--orange))' }}>{eyebrow}</p>
        <h1 className="display text-4xl font-extrabold md:text-6xl">{title}</h1>
        {children && <p className="mt-4 text-base text-muted-foreground md:text-lg">{children}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </header>
  );
}

export function Field({ label, id, hint, children }: { label: string; id: string; hint?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="field-label">{label}</label>
      {children}
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}
export const TextInput = (p: InputHTMLAttributes<HTMLInputElement>) => <input {...p} className={cn('input', p.className)} />;
export const TextArea = (p: TextareaHTMLAttributes<HTMLTextAreaElement>) => <textarea rows={4} {...p} className={cn('input', p.className)} />;
export const Select = (p: SelectHTMLAttributes<HTMLSelectElement>) => <select {...p} className={cn('input', p.className)} />;

export function Notice({ kind = 'error', children }: { kind?: 'error' | 'ok' | 'info'; children: ReactNode }) {
  const c = kind === 'error' ? '356 70% 64%' : kind === 'ok' ? '148 38% 56%' : '268 78% 70%';
  return (
    <div role={kind === 'error' ? 'alert' : 'status'} className="flash rounded-lg border px-4 py-3 text-sm"
      style={{ borderColor: `hsl(${c} / .5)`, background: `hsl(${c} / .1)`, color: `hsl(${c})` }} data-testid={`notice-${kind}`}>
      {children}
    </div>
  );
}

export function EmptyState({ title, children, action, art }: { title: string; children: ReactNode; action?: ReactNode; art?: ReactNode }) {
  return (
    <div className="panel halftone rise flex flex-col items-center px-6 py-14 text-center">
      {art && <div className="mb-5 opacity-90">{art}</div>}
      <h2 className="display text-2xl font-bold">{title}</h2>
      <p className="mt-2 max-w-md text-muted-foreground">{children}</p>
      {action && <div className="mt-6 flex flex-wrap justify-center gap-2">{action}</div>}
    </div>
  );
}

export function CategoryChip({ category }: { category: string }) {
  return <span className="chip" style={{ ['--c' as string]: hueFor(category) }}>{category}</span>;
}

export function NavLinkBtn({ href, children, primary, testid }: { href: string; children: ReactNode; primary?: boolean; testid?: string }) {
  return <Link href={href} className={cn('btn', primary && 'btn-primary')} data-testid={testid}>{children}</Link>;
}

export const fmtDate = (s: string) => new Date(s).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
export const fmtTime = (s: string) => new Date(s).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
export const errMsg = (e: unknown) => (e instanceof Error ? e.message : String(e));
export const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'item';
