import { useState, type ReactNode } from 'react';
import { Link, useLocation } from 'wouter';
import { Menu, X, FlaskConical, AlertTriangle, RotateCcw, Download, Check, ArrowLeft } from 'lucide-react';
import { useLab } from '../hooks/use-lab';
import { download } from '../lib/storage';
import { cn } from '../lib/utils';

const NAV = [
  ['/', 'Comic Lab home'], ['/comics', 'Comic Studio'], ['/create', 'Create Character'], ['/characters', 'My Characters'], ['/universe', 'My Universe'],
  ['/teams', 'Team Builder'], ['/matchups', 'Matchups'], ['/stories', 'Story Studio'], ['/inspiration', 'Inspiration'],
] as const;

export function Shell({ children }: { children: ReactNode }) {
  const [loc] = useLocation();
  const [open, setOpen] = useState(false);
  const { status, error, recoveryRaw, reload } = useLab();
  const active = (href: string) => (href === '/' ? loc === '/' : loc === href || loc.startsWith(href + '/'));
  return (
    <div className="min-h-[100dvh]">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 btn">Skip to content</a>
      <header className="sticky top-0 z-40 border-b border-border/70 backdrop-blur-md" style={{ background: 'hsl(262 26% 7% / .82)' }}>
        <nav aria-label="Choose an app" className="border-b border-border/60">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-5 gap-y-1 px-4 py-2 text-xs md:px-6">
            <a href="/" className="py-1 text-muted-foreground hover:text-foreground" data-testid="link-all-apps">All apps</a>
            <a href="/explore" className="py-1 text-muted-foreground hover:text-foreground"><span className="mr-1.5 opacity-60" aria-hidden="true">01</span>What If?</a>
            <a href="/create" className="py-1 text-muted-foreground hover:text-foreground"><span className="mr-1.5 opacity-60" aria-hidden="true">02</span>Make It Weird</a>
            <a href="/comic-lab/" aria-current="true" className="py-1 text-[hsl(var(--orange))]"><span className="mr-1.5 opacity-60" aria-hidden="true">03</span>Comic Lab</a>
          </div>
        </nav>
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 md:px-6">
          <Link href="/" className="flex items-center gap-2.5" data-testid="link-home-brand">
            <span className="grid h-9 w-9 place-items-center rounded-lg border border-[hsl(22_88%_56%/.6)] bg-[hsl(22_88%_56%/.12)]">
              <FlaskConical className="h-5 w-5" style={{ color: 'hsl(var(--orange))' }} aria-hidden />
            </span>
            <span className="display text-lg font-extrabold tracking-tight">COMIC<span style={{ color: 'hsl(var(--orange))' }}>LAB</span></span>
          </Link>
          <nav aria-label="Comic Lab" className="ml-2 hidden min-w-0 flex-1 items-center gap-0.5 xl:flex">
            {NAV.slice(1).map(([href, label]) => (
              <Link key={href} href={href} aria-current={active(href) ? 'page' : undefined} data-testid={`nav-${href.slice(1)}`}
                className={cn('whitespace-nowrap rounded-md px-2 py-1.5 text-[13px] transition-colors hover:text-foreground', href === '/comics' && 'mr-1 border border-[hsl(22_88%_56%/.55)] font-semibold text-[hsl(var(--orange))]', active(href) ? 'bg-[hsl(268_50%_30%/.5)] text-foreground' : 'text-muted-foreground')}>
                {label}
              </Link>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <span className="hidden items-center gap-1.5 whitespace-nowrap text-xs sm:flex" data-testid="status-save" role="status"
              style={{ color: status === 'saved' ? 'hsl(var(--moss))' : 'hsl(356 70% 66%)' }}>
              {status === 'saved' ? <Check className="h-3.5 w-3.5" aria-hidden /> : <AlertTriangle className="h-3.5 w-3.5" aria-hidden />}
              {status === 'saved' ? 'Saved in this browser' : 'Not saved'}
            </span>
            <span className="xl:hidden"><button className="btn btn-ghost btn-sm" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="mobile-nav" data-testid="button-menu">
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}<span className="sr-only">Menu</span>
            </button></span>
          </div>
        </div>
        {open && (
          <nav id="mobile-nav" aria-label="Comic Lab mobile" className="rise border-t border-border px-4 pb-4 xl:hidden">
            <div className="grid grid-cols-2 gap-1 pt-3">
              {NAV.map(([href, label]) => (
                <Link key={href} href={href} onClick={() => setOpen(false)} aria-current={active(href) ? 'page' : undefined}
                  className={cn('rounded-md px-3 py-2.5 text-sm', active(href) ? 'bg-[hsl(268_50%_30%/.5)]' : 'text-muted-foreground')}>{label}</Link>
              ))}
            </div>
            <a href="/" className="mt-3 flex items-center gap-2 px-3 text-sm text-muted-foreground"><ArrowLeft className="h-4 w-4" />Multiverse Engine</a>
          </nav>
        )}
      </header>
      {error && (
        <div role="alert" className="border-b border-[hsl(356_60%_40%)] bg-[hsl(356_50%_18%/.6)]" data-testid="banner-error">
          <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 text-sm md:flex-row md:items-center md:px-6">
            <AlertTriangle className="h-5 w-5 shrink-0 text-[hsl(356_80%_72%)]" aria-hidden />
            <p className="flex-1"><strong>Your last change was not saved.</strong> {error} Nothing already saved has been erased. Changes made in another tab are blocked until you reload.</p>
            <div className="flex gap-2">
              {recoveryRaw && <button className="btn btn-sm" onClick={() => download(recoveryRaw, 'comic-lab-recovery.json', 'application/json')} data-testid="button-export-recovery"><Download className="h-4 w-4" />Export recovery copy</button>}
              <button className="btn btn-sm btn-violet" onClick={reload} data-testid="button-reload"><RotateCcw className="h-4 w-4" />Reload saved data</button>
            </div>
          </div>
        </div>
      )}
      <main id="main" className="mx-auto max-w-7xl px-4 py-8 md:px-6 md:py-12">{children}</main>
      <footer className="mx-auto max-w-7xl border-t border-border/60 px-4 py-8 text-sm text-muted-foreground md:px-6">
        <div className="flex flex-col gap-3 md:flex-row md:justify-between">
          <p>Your universe lives only in this browser. Clearing browser data erases it, so export a JSON copy from My Universe now and then. Writing comes from a local engine that uses curated templates and follows set rules. It is not an AI service and does not understand open-ended instructions.</p>
          <a href="/" className="underline-offset-4 hover:underline" data-testid="link-ecosystem">All apps · Multiverse Engine</a>
        </div>
      </footer>
    </div>
  );
}
