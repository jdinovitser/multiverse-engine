import { createContext, lazy, Suspense, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useLocation } from 'wouter';
import type { Possibility } from '@/lib/engine';
import { ErrorBoundary } from '@/components/error-boundary';

// Listening controls can be shared without pulling in the player, story builder,
// or speech controller. None of those run until a story is explicitly opened.
const StorySession = lazy(() => import('./story-session'));

export type OpenStoryArgs = { p: Possibility; projectId: string | null; onSave?: () => Promise<boolean>; saved?: boolean };
type Selected = OpenStoryArgs & { returnFocus: HTMLElement | null };
type Ctx = { openStory: (a: OpenStoryArgs) => void; closeStory: () => void; activeId: string | null };

const StorytellerContext = createContext<Ctx | null>(null);

export function useStoryteller() {
  const c = useContext(StorytellerContext);
  if (!c) throw new Error('useStoryteller must be used inside StorytellerProvider');
  return c;
}

export function StorytellerProvider({ children }: { children: ReactNode }) {
  const [sel, setSel] = useState<Selected | null>(null);
  const [location] = useLocation();
  const closeStory = useCallback(() => {
    setSel((cur) => {
      const el = cur?.returnFocus;
      if (el && el.isConnected) requestAnimationFrame(() => el.focus());
      return null;
    });
  }, []);

  const openStory = useCallback((a: OpenStoryArgs) => {
    const active = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setSel({ ...a, returnFocus: active });
  }, []);

  // Leaving the page closes the story and silences the narrator.
  const firstPath = useRef(location);
  useEffect(() => {
    if (firstPath.current === location) return;
    firstPath.current = location;
    setSel(null);
  }, [location]);

  const value = useMemo(() => ({ openStory, closeStory, activeId: sel?.p.id ?? null }), [openStory, closeStory, sel?.p.id]);

  return (
    <StorytellerContext.Provider value={value}>
      {children}
      {sel && (
        <ErrorBoundary key={sel.p.id} FallbackComponent={() => <StoryNotice failed onClose={closeStory} />}>
          <Suspense fallback={<StoryNotice onClose={closeStory} />}>
            <StorySession p={sel.p} projectId={sel.projectId} onSave={sel.onSave} saved={sel.saved} onClose={closeStory} />
          </Suspense>
        </ErrorBoundary>
      )}
    </StorytellerContext.Provider>
  );
}

function StoryNotice({ failed = false, onClose }: { failed?: boolean; onClose: () => void }) {
  return (
    <section className="fixed inset-x-0 bottom-0 z-50 m-2 rounded-3xl border bg-card p-5 text-foreground md:m-5"
      onKeyDown={(e) => { if (e.key === 'Escape') { e.stopPropagation(); onClose(); } }}>
      <p role={failed ? 'alert' : 'status'}>{failed ? 'The Storyteller could not load. Close it and reload the page to try again.' : 'Opening the Storyteller…'}</p>
      <button type="button" autoFocus onClick={onClose} className="mt-3 underline">Close the story and return to reading</button>
    </section>
  );
}
