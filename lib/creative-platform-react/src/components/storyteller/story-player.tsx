import { useEffect, useRef, useState, type ReactNode } from 'react';
import { BookOpen, Bookmark, Check, ChevronDown, ChevronUp, Loader2, Pause, Play, RotateCcw, Square, X } from 'lucide-react';
import type { Possibility } from '../../lib/engine';
import type { Story } from '../../lib/storyteller/story';
import type { useNarration } from '../../hooks/use-narration';
import { WorldPlate } from '../world-plate';
import { useToast } from '../../hooks/use-toast';

type Narration = ReturnType<typeof useNarration>;

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
const fmt = (ms: number) => { const s = Math.max(0, Math.floor(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

const STATUS_LINE: Record<string, string> = {
  idle: 'Ready when you are',
  starting: 'Starting the device voice',
  playing: 'Narrating',
  paused: 'Paused mid-sentence',
  finished: 'The story is told',
  interrupted: 'The narration was interrupted',
  error: 'The device voice needs attention',
  unsupported: 'Narration unavailable here',
};

export function StoryPlayer({ p, projectId, story, narration, onSave, saved, onClose }: {
  p: Possibility; projectId: string | null; story: Story; narration: Narration; onSave?: () => Promise<boolean>; saved: boolean; onClose: () => void;
}) {
  const { state, play, pause, resume, restart, stop } = narration;
  const { toast } = useToast();
  const [min, setMin] = useState(false);
  const [readAll, setReadAll] = useState(false);
  const [saving, setSaving] = useState(false);
  const [kept, setKept] = useState(saved);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => { headingRef.current?.focus(); }, []);
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const apply = () => document.body.style.setProperty('--story-pad', `${el.offsetHeight + 16}px`);
    apply();
    const ro = new ResizeObserver(apply);
    ro.observe(el);
    document.body.classList.add('storyteller-open');
    return () => { ro.disconnect(); document.body.classList.remove('storyteller-open'); document.body.style.removeProperty('--story-pad'); };
  }, []);

  const s = state.status;
  const speaking = s === 'playing';
  const blocked = state.availability === 'unsupported';
  const missingVoice = state.availability === 'no-local-voice';
  const checking = state.availability === 'checking';
  const ci = Math.min(Math.max(state.chapterIndex, 0), story.chapters.length - 1);
  const chapter = story.chapters[ci];
  const pct = Math.round(Math.min(1, Math.max(0, state.progress)) * 100);
  const begun = s !== 'idle' && s !== 'unsupported';

  const primary = (() => {
    if (s === 'playing') return { label: 'Pause', icon: <Pause size={22} />, act: pause };
    if (s === 'paused') return { label: 'Resume', icon: <Play size={22} className="ml-0.5" />, act: resume };
    if (s === 'starting') return { label: 'Starting', icon: <Loader2 size={22} className="animate-spin" />, act: () => {} };
    if (s === 'finished') return { label: 'Hear it again', icon: <RotateCcw size={20} />, act: restart };
    if (s === 'interrupted' || s === 'error') return { label: 'Try playing again', icon: <Play size={22} className="ml-0.5" />, act: play };
    return { label: 'Play the story', icon: <Play size={22} className="ml-0.5" />, act: play };
  })();

  const doSave = async () => {
    if (!onSave || saving) return;
    setSaving(true);
    try {
      const ok = await onSave();
      if (ok) { setKept(true); toast({ title: 'Kept in My Multiverse', description: `${p.title} is saved with its world.` }); }
      else toast({ title: 'Not saved yet', description: 'The save did not complete. Your work is still queued; try again in a moment.', variant: 'destructive' });
    } catch (e) {
      toast({ title: 'Could not save', description: e instanceof Error ? e.message : 'Something went wrong while saving.', variant: 'destructive' });
    } finally { setSaving(false); }
  };

  return (
    <section ref={rootRef} role="region" aria-label={`The Storyteller: ${story.title}`}
      onKeyDown={(e) => { if (e.key === 'Escape') { e.stopPropagation(); onClose(); } }}
      className={`no-print fixed inset-x-0 bottom-0 z-50 px-2 pb-2 md:px-5 md:pb-5 pointer-events-none ${speaking ? 'is-speaking' : ''}`} data-testid="panel-storyteller">
      <div className="story-enter story-stage pointer-events-auto mx-auto max-w-6xl overflow-hidden rounded-[1.75rem] border border-[hsl(var(--brass)/0.28)] text-foreground shadow-[0_40px_120px_-30px_hsl(14_80%_40%/0.45)]">
        <div className="tide-line" />
        {min ? (
          <div className="flex items-center gap-3 p-2.5 pr-3">
            <div className="relative h-12 w-12 shrink-0 rounded-full">
              <span className="story-lantern" /><span className="story-lantern story-lantern--2" />
              <WorldPlate p={p} projectId={projectId} className="h-full w-full overflow-hidden rounded-full [&>div:first-child]:h-full [&_.plate-label]:hidden [&>ul]:hidden" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="kicker !text-[0.56rem] text-[hsl(var(--brass))] flex items-center gap-2"><span className="story-breath" aria-hidden />{STATUS_LINE[s]}</p>
              <p className="font-display text-lg leading-tight truncate">{chapter?.title} <span className="text-muted-foreground italic">· {story.title}</span></p>
            </div>
            <CircleBtn label={primary.label} onClick={primary.act} disabled={blocked || s === 'starting' || checking} small testid="button-story-primary-mini">{primary.icon}</CircleBtn>
            <IconBtn label="Expand the storyteller" onClick={() => setMin(false)} testid="button-story-expand"><ChevronUp size={18} /></IconBtn>
            <IconBtn label="Close the story and return to reading" onClick={onClose} testid="button-story-close-mini"><X size={18} /></IconBtn>
          </div>
        ) : (
          <div className="grid md:grid-cols-[260px_1fr] lg:grid-cols-[300px_1fr] max-h-[82dvh] md:max-h-[72dvh]">
            {/* Artwork: the window into the world */}
            <div className="relative h-40 md:h-auto overflow-hidden">
              <div className="story-art absolute inset-0">
                <WorldPlate p={p} projectId={projectId} className="h-full [&>div:first-child]:h-full [&>ul]:hidden" />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t md:bg-gradient-to-r from-transparent via-transparent to-[hsl(197_58%_6%/0.9)]" />
              <div className="absolute inset-0 bg-gradient-to-t from-[hsl(197_58%_6%/0.85)] via-transparent to-transparent md:hidden" />
              <div className="absolute left-4 top-4 flex items-center gap-2 plate-label">
                <span className="story-breath" aria-hidden /> {speaking ? 'Narrating now' : STATUS_LINE[s]}
              </div>
            </div>

            <div className="flex min-h-0 flex-col">
              <header className="flex items-start gap-3 px-5 pt-5 md:px-8 md:pt-7">
                <div className="min-w-0 flex-1">
                  <p className="kicker text-[hsl(var(--brass))]">The Storyteller · Chapter {ROMAN[ci] ?? ci + 1} of {ROMAN[story.chapters.length - 1] ?? story.chapters.length}</p>
                  <h2 ref={headingRef} tabIndex={-1} className="mt-2 text-3xl md:text-4xl leading-[1.02] outline-none" data-testid="text-story-title">{story.title}</h2>
                  <p className="mt-1 font-display italic text-muted-foreground truncate">{story.subtitle}</p>
                </div>
                <IconBtn label="Minimise the storyteller" onClick={() => setMin(true)} testid="button-story-minimise"><ChevronDown size={18} /></IconBtn>
                <IconBtn label="Close the story and return to reading" onClick={onClose} testid="button-story-close"><X size={18} /></IconBtn>
              </header>

              <div className="min-h-0 flex-1 overflow-y-auto px-5 md:px-8 mt-4" aria-live="off">
                {(blocked || missingVoice) && <VoiceNotice availability={state.availability} />}
                {(s === 'error' || s === 'interrupted') && (
                  <p role="alert" className="mb-4 rounded-xl border border-[hsl(var(--ember)/0.5)] bg-[hsl(var(--ember)/0.08)] px-4 py-3 text-sm">
                    {s === 'interrupted' ? 'Something else claimed the speaker, or the tab was hidden. Pick up where it stopped, or begin again.' : state.error ?? 'Your browser stopped the narration.'} Retry with Play, or Restart from the opening.
                  </p>
                )}
                {readAll ? (
                  <div className="space-y-7 pb-4" data-testid="text-story-full">
                    {story.chapters.map((c, i) => (
                      <article key={c.id} className="max-w-[62ch]">
                        <p className="kicker !text-[0.6rem] text-muted-foreground">{ROMAN[i] ?? i + 1} · {c.title}</p>
                        <p className={`mt-2 font-display text-xl leading-relaxed ${i === ci && begun ? 'text-foreground' : 'text-foreground/80'}`}>{c.text}</p>
                      </article>
                    ))}
                  </div>
                ) : chapter && (
                  <article key={chapter.id} className="story-fade max-w-[62ch] pb-4" data-testid="text-story-chapter">
                    <p className="kicker !text-[0.6rem] text-[hsl(var(--jade))]">{chapter.title}</p>
                    <p className="story-dropcap mt-3 font-display text-xl md:text-2xl leading-relaxed text-foreground/90">{chapter.text}</p>
                  </article>
                )}
                <ol className="flex flex-wrap gap-x-4 gap-y-1 pb-4" aria-label="Chapters">
                  {story.chapters.map((c, i) => (
                    <li key={c.id} aria-current={i === ci && begun ? 'step' : undefined} className={`kicker !text-[0.56rem] ${i === ci && begun ? 'text-[hsl(var(--ember))]' : i < ci ? 'text-foreground/60' : 'text-muted-foreground/60'}`}>
                      {ROMAN[i] ?? i + 1} {c.title}
                    </li>
                  ))}
                </ol>
              </div>

              <footer className="border-t border-[hsl(var(--brass)/0.15)] px-5 py-4 md:px-8">
                <div className="flex items-center gap-3 text-xs text-muted-foreground font-mono">
                  <span data-testid="text-story-elapsed" aria-label="Time spent narrating">{fmt(state.elapsedMs)}</span>
                  <div className="story-rule flex-1" role="progressbar" aria-label={state.progressKind === 'word' ? 'Story progress by spoken words' : 'Approximate story progress by passage'} aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
                    <span style={{ transform: `scaleX(${pct / 100})` }} />
                  </div>
                  <span data-testid="text-story-progress">{state.progressKind === 'chunk' ? '~' : ''}{pct}%</span>
                </div>
                <p className="mt-1 text-[0.68rem] text-muted-foreground/80">
                  {state.progressKind === 'chunk' ? 'Approximate: this browser reports progress per passage, not per word.' : 'Measured from the words spoken so far.'} No runtime is promised; voices pace differently.
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <CircleBtn label={primary.label} onClick={primary.act} disabled={blocked || s === 'starting' || checking} testid="button-story-primary">{primary.icon}</CircleBtn>
                  <span className="mr-auto pl-1 hidden sm:block">
                    <span className="block font-display italic text-lg leading-none">{checking ? 'Listening for a voice' : primary.label}</span>
                    <span className="block text-[0.68rem] text-muted-foreground mt-1">{state.voiceName ? `Voice: ${state.voiceName}${state.voiceLanguage ? ` (${state.voiceLanguage})` : ''}` : 'Chosen automatically from this device'}</span>
                  </span>
                  <PillBtn label="Restart from the opening" onClick={restart} disabled={blocked || checking} testid="button-story-restart"><RotateCcw size={14} /> Restart</PillBtn>
                  <PillBtn label="Stop narration" onClick={stop} disabled={!(s === 'playing' || s === 'paused' || s === 'starting')} testid="button-story-stop"><Square size={13} /> Stop</PillBtn>
                  <PillBtn label={readAll ? 'Show the current chapter' : 'Read the whole story'} onClick={() => setReadAll((v) => !v)} pressed={readAll} testid="button-story-read"><BookOpen size={14} /> {readAll ? 'Chapter' : 'Read all'}</PillBtn>
                  {onSave && (kept ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs text-[hsl(var(--jade))]" data-testid="status-story-kept"><Check size={14} /> In My Multiverse</span>
                  ) : (
                    <PillBtn label="Keep this world in My Multiverse" onClick={() => { void doSave(); }} disabled={saving} testid="button-story-save">
                      {saving ? <Loader2 size={14} className="animate-spin" /> : <Bookmark size={14} />} {saving ? 'Keeping' : 'Keep'}
                    </PillBtn>
                  ))}
                </div>
                <p className="mt-2 sm:hidden text-[0.68rem] text-muted-foreground">{state.voiceName ? `Voice: ${state.voiceName}` : 'Voice chosen automatically from this device'}</p>
              </footer>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

function VoiceNotice({ availability }: { availability: string }) {
  return (
    <div role="status" className="mb-5 rounded-2xl border border-[hsl(var(--brass)/0.35)] bg-[hsl(var(--brass)/0.06)] p-4 text-sm leading-relaxed" data-testid="status-story-voice">
      {availability === 'no-local-voice' ? (
        <>
          <p className="font-display text-lg">No narrator voice is installed on this device.</p>
          <p className="mt-1 text-muted-foreground">The Storyteller only uses voices that live on your own device, so nothing is sent anywhere. Add an English speech voice in your system settings (Speech or Text-to-speech on Windows, macOS, iOS, Android), then reopen this story. Until then, read on below.</p>
        </>
      ) : (
        <>
          <p className="font-display text-lg">This browser cannot narrate.</p>
          <p className="mt-1 text-muted-foreground">Speech synthesis is not available here. Recent Chrome, Edge, Safari and Firefox usually support it. The full story is readable below.</p>
        </>
      )}
      <p className="mt-2 text-xs text-muted-foreground/80">The voice is picked automatically and differs by browser and device; a particular voice or accent is never guaranteed.</p>
    </div>
  );
}

function CircleBtn({ label, onClick, disabled, children, small, testid }: { label: string; onClick: () => void; disabled?: boolean; children: ReactNode; small?: boolean; testid: string }) {
  return (
    <button type="button" onClick={onClick} disabled={disabled} aria-label={label} title={label}
      className={`grid shrink-0 place-items-center rounded-full bg-[hsl(var(--ember))] text-[hsl(197_60%_6%)] shadow-[0_10px_30px_-8px_hsl(var(--ember)/0.7)] transition-transform hover:scale-105 active:scale-95 disabled:opacity-40 disabled:hover:scale-100 ${small ? 'h-11 w-11' : 'h-14 w-14'}`} data-testid={testid}>
      {children}
    </button>
  );
}

function PillBtn({ label, onClick, disabled, pressed, children, testid }: { label: string; onClick: () => void; disabled?: boolean; pressed?: boolean; children: ReactNode; testid: string }) {
  return (
    <button type="button" onClick={onClick} disabled={disabled} aria-label={label} aria-pressed={pressed} title={label}
      className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs transition-colors hover:border-[hsl(var(--brass))] disabled:opacity-35 disabled:hover:border-border ${pressed ? 'border-[hsl(var(--brass))] text-[hsl(var(--brass))]' : ''}`} data-testid={testid}>
      {children}
    </button>
  );
}

function IconBtn({ label, onClick, children, testid }: { label: string; onClick: () => void; children: ReactNode; testid: string }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} title={label} className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-transparent text-muted-foreground hover:border-border hover:text-foreground" data-testid={testid}>
      {children}
    </button>
  );
}
