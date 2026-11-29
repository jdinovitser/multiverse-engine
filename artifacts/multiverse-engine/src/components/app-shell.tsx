import { useState, type ReactNode } from 'react';
import { Link, useLocation } from 'wouter';
import { Menu, X } from 'lucide-react';

const NAV = [
  { href: '/', label: 'Home', match: ['/'] },
  { href: '/explore', label: 'Explore', match: ['/explore', '/what-if'] },
  { href: '/create', label: 'Create', match: ['/create', '/make-it-weird'] },
  { href: '/multiverse', label: 'My Multiverse', match: ['/multiverse', '/saved'] },
  { href: '/history', label: 'History', match: ['/history'] },
];
const isActive = (loc: string, m: string[]) => m.some((x) => (x === '/' ? loc === '/' : loc.startsWith(x)));

export function AppShell({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const [open, setOpen] = useState(false);
  const lab = location.startsWith('/make-it-weird') || location.startsWith('/create');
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
            <span className="kicker !text-[0.72rem] !tracking-[0.28em]">Possibility Engine</span>
            {lab && <span className="hidden sm:inline weird-tag !text-[0.58rem] !py-0.5">Make It Weird</span>}
          </Link>
          <nav className="hidden md:flex items-center gap-1" aria-label="Primary">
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
                  {n.label}
                  {active && <span className="absolute left-1/2 -translate-x-1/2 bottom-0.5 h-1 w-1 rounded-full bg-primary" />}
                </Link>
              );
            })}
            <a href="/comic-lab/" className="px-3 py-2 text-sm rounded-full text-[#da8051] hover:text-foreground" data-testid="link-nav-comic-lab">Comic Lab</a>
          </nav>
          <button className="md:hidden p-2 -mr-2" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen((o) => !o)} data-testid="button-menu">
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
        {open && (
          <nav className="md:hidden border-t px-5 py-3 flex flex-col" aria-label="Mobile">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} onClick={() => setOpen(false)} className="py-3 font-display text-xl italic" data-testid={`link-mobile-${n.href.slice(1) || 'home'}`}>
                {n.label}
              </Link>
            ))}
            <a href="/comic-lab/" className="py-3 font-display text-xl italic text-[#da8051]" data-testid="link-mobile-comic-lab">Comic Lab</a>
          </nav>
        )}
      </header>
      <main id="main" className="flex-1">{children}</main>
      <footer className="no-print border-t mt-20">
        <div className="mx-auto max-w-7xl px-5 py-8 flex flex-col md:flex-row gap-3 justify-between text-sm text-muted-foreground">
          <span className="font-display italic">Worlds are generated on your device and kept for you on our server, tied to this browser. No account needed.</span>
          <Link href="/engine" className="kicker hover:text-primary">Platform and architecture</Link>
        </div>
      </footer>
    </div>
  );
}
