import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useLocation } from 'wouter';
import type { Possibility } from '@/lib/engine';
import { buildStory, type Story } from '@/lib/storyteller/story';
import { useNarration } from '@/hooks/use-narration';
import { StoryPlayer } from '@/components/storyteller/story-player';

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
  const story: Story | null = useMemo(() => {
    if (!sel) return null;
    try { return buildStory(sel.p); } catch { return null; }
  }, [sel?.p]);
  const narration = useNarration(story);
  const stopRef = useRef(narration.stop);
  stopRef.current = narration.stop;

  const closeStory = useCallback(() => {
    stopRef.current();
    setSel((cur) => {
      const el = cur?.returnFocus;
      if (el && el.isConnected) requestAnimationFrame(() => el.focus());
      return null;
    });
  }, []);

  const openStory = useCallback((a: OpenStoryArgs) => {
    const active = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setSel((cur) => {
      if (cur && cur.p.id !== a.p.id) stopRef.current();
      return { ...a, returnFocus: active };
    });
  }, []);

  // Leaving the page closes the story and silences the narrator.
  const firstPath = useRef(location);
  useEffect(() => {
    if (firstPath.current === location) return;
    firstPath.current = location;
    stopRef.current();
    setSel(null);
  }, [location]);

  useEffect(() => () => { stopRef.current(); }, []);

  const value = useMemo(() => ({ openStory, closeStory, activeId: sel?.p.id ?? null }), [openStory, closeStory, sel?.p.id]);

  return (
    <StorytellerContext.Provider value={value}>
      {children}
      {sel && story && (
        <StoryPlayer key={story.id} p={sel.p} projectId={sel.projectId} story={story} narration={narration} onSave={sel.onSave} saved={!!sel.saved} onClose={closeStory} />
      )}
    </StorytellerContext.Provider>
  );
}
