import { useState, type ReactNode } from 'react';
import { Link, useLocation } from 'wouter';
import { Menu, X } from 'lucide-react';

const NAV = [
  { href: '/', label: 'All apps', number: '', match: ['/'] },
  { href: '/explore', label: 'What If?', number: '01', match: ['/explore', '/what-if'] },
  { href: '/create', label: 'Make It Weird', number: '02', match: ['/create', '/make-it-weird', '/lab'] },
];
const WORKSPACE_NAV = [
  { href: '/multiverse', label: 'Saved projects', match: ['/multiverse', '/saved'] },
  { href: '/history', label: 'Activity', match: ['/history'] },
];
const PLATFORM_NAV = [
  { href: '/architecture', label: 'Architecture', match: ['/architecture'] },
  { href: '/judges-guide', label: "Judges' Guide", match: ['/judges-guide', '/judge-guide.html'] },
];
const isActive = (loc: string, m: string[]) => m.some((x) => (x === '/' ? loc === '/' : loc.startsWith(x)));

export function AppShell({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const [open, setOpen] = useState(false);
  const platform = isActive(location, ['/architecture', '/judges-guide', '/judge-guide.html']);
  const lab = location.startsWith('/make-it-weird') || location.startsWith('/create') || location.startsWith('/lab');
  return (
    <div className={`min-h-[100dvh] flex flex-col ${lab ? 'lab lab-grid' : 'starfield'}`}>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[70] bg-primary text-primary-foreground px-3 py-2 rounded-md">Skip to content</a>
      <header className={`no-print sticky top-0 z-40 backdrop-blur-md ${lab ? 'bg-background/85 border-b-2' : 'bg-background/70 border-b'}`}>
        <div className="mx-auto max-w-7xl px-5 h-16 flex items-center justify-between gap-6">
          <Link href="/" className="flex items-center gap-2.5 group" data-testid="link-home">
            <svg width="22" height="30" viewBox="0 0 22 30" aria-hidden="true" className="transition-transform group-hover:-rotate-6">
              <path d="M2 30 V11 A9 9 0 0 1 20 11 V30 Z" fill="hsl(var(--primary))" />
              <path d="M6 30 V12 A5 5 0 0 1 16 12 V30 Z" fill="hsl(var(--background))" />
            </svg>
            <span className="kicker !text-[0.72rem] !tracking-[0.2em]">Multiverse Engine</span>
          </Link>
          <nav className="hidden xl:flex items-center gap-1" aria-label="Choose an app">
            {NAV.map((n) => {
              const active = isActive(location, n.match);
              return (
                <Link
                  key={n.href}
                  href={n.href}
                  data-testid={`link-nav-${n.href.slice(1) || 'home'}`}
                  aria-current={active ? 'page' : undefined}
                  className={`relative px-3.5 py-2 text-sm rounded-full transition-colors ${active ? 'text-primary' : 'text-muted-foreground hover:text-foreground'}`}
                >
                  {n.number && <span className="mr-2 font-mono text-xs opacity-60" aria-hidden="true">{n.number}</span>}{n.label}
                  {active && <span className="absolute left-1/2 -translate-x-1/2 bottom-0.5 h-1 w-1 rounded-full bg-primary" />}
                </Link>
              );
            })}
            <a href="/comic-lab/" className="px-3 py-2 text-sm rounded-full text-[#da8051] hover:text-foreground" data-testid="link-nav-comic-lab"><span className="mr-2 font-mono text-xs opacity-60" aria-hidden="true">03</span>Comic Lab</a>
          </nav>
          <nav className="hidden xl:flex items-center gap-1 border-l pl-4" aria-label="Platform">
            {PLATFORM_NAV.map((n) => {
              const active = isActive(location, n.match);
              return <Link key={n.href} href={n.href} data-testid={`link-platform-${n.href.slice(1)}`} aria-current={active ? 'page' : undefined} className={`px-3 py-2 font-mono text-xs uppercase tracking-[0.14em] rounded-full transition-colors ${active ? 'text-primary' : 'text-muted-foreground hover:text-foreground'}`}>{n.label}</Link>;
            })}
          </nav>
          <button className="xl:hidden flex items-center gap-2 p-2 -mr-2 text-sm" aria-label={open ? 'Close app menu' : 'Choose an app'} aria-expanded={open} aria-controls="app-menu" onClick={() => setOpen((o) => !o)} data-testid="button-menu">
            Apps {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
        {open && (
          <nav id="app-menu" className="xl:hidden border-t px-5 py-3 flex flex-col" aria-label="Choose an app">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} onClick={() => setOpen(false)} aria-current={isActive(location, n.match) ? 'page' : undefined} className="py-3 font-display text-xl italic" data-testid={`link-mobile-${n.href.slice(1) || 'home'}`}>
                {n.number && <span className="mr-3 font-mono text-xs not-italic text-muted-foreground" aria-hidden="true">{n.number}</span>}{n.label}
              </Link>
            ))}
            <a href="/comic-lab/" className="py-3 font-display text-xl italic text-[#da8051]" data-testid="link-mobile-comic-lab"><span className="mr-3 font-mono text-xs not-italic opacity-60" aria-hidden="true">03</span>Comic Lab</a>
          </nav>
        )}
        {open && (
          <nav className="xl:hidden border-t px-5 py-3 flex flex-wrap gap-x-6" aria-label="Platform">
            {PLATFORM_NAV.map((n) => (
              <Link key={n.href} href={n.href} onClick={() => setOpen(false)} aria-current={isActive(location, n.match) ? 'page' : undefined} className="py-3 kicker hover:text-primary" data-testid={`link-mobile-platform-${n.href.slice(1)}`}>{n.label}</Link>
            ))}
          </nav>
        )}
      </header>
      {location !== '/' && !platform && (
        <div className="no-print border-b bg-background/50">
          <div className="mx-auto max-w-7xl px-5 py-3 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-medium">
              {lab ? 'App 02 · Make It Weird' : isActive(location, ['/explore', '/what-if']) ? 'App 01 · What If?' : 'What If? + Make It Weird'}
            </p>
            <nav aria-label="Shared workspace for What If? and Make It Weird" className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
              {lab && <>
                <Link href="/create" aria-current={location === '/create' || location === '/make-it-weird' ? 'page' : undefined} className="hover:text-primary">Simple creator</Link>
                <Link href="/lab" aria-current={location === '/lab' ? 'page' : undefined} className="hover:text-primary" data-testid="link-nav-lab">Mad Scientist Lab</Link>
              </>}
              {WORKSPACE_NAV.map((n) => (
                <Link key={n.href} href={n.href} data-testid={`link-nav-${n.href.slice(1)}`} aria-current={isActive(location, n.match) ? 'page' : undefined} className="hover:text-primary">{n.label}</Link>
              ))}
            </nav>
          </div>
        </div>
      )}
      <main id="main" className="flex-1">{children}</main>
      <footer className="no-print border-t mt-20">
        <div className="mx-auto max-w-7xl px-5 py-8 flex flex-col md:flex-row gap-3 justify-between text-sm text-muted-foreground">
          <span>Three creative apps. Choose your own starting point. No account needed.</span>
          <Link href="/engine" className="kicker hover:text-primary">Platform and architecture</Link>
        </div>
      </footer>
    </div>
  );
}
