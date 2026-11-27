import { Headphones } from 'lucide-react';
import type { Possibility } from '@/lib/engine';
import { useStoryteller } from '@/components/storyteller/storyteller-context';

type Variant = 'nocturne' | 'lab' | 'quiet';

/** Opens The Storyteller for a possibility. Never starts speaking by itself. */
export function ListenButton({ p, projectId, onSave, saved, variant = 'nocturne', className = '', label = 'Listen to the Story' }: {
  p: Possibility; projectId: string | null; onSave?: () => Promise<boolean>; saved?: boolean; variant?: Variant; className?: string; label?: string;
}) {
  const { openStory, activeId } = useStoryteller();
  const open = activeId === p.id;
  const styles: Record<Variant, string> = {
    nocturne: 'gap-3 pl-2 pr-5 py-2 rounded-full border border-[hsl(var(--brass)/0.45)] bg-[hsl(197_60%_5%/0.6)] text-foreground hover:border-[hsl(var(--ember))] backdrop-blur',
    lab: 'gap-3 pl-2 pr-5 py-2 rounded-full border-2 border-border bg-card text-foreground shadow-[4px_4px_0_hsl(var(--border))] hover:-translate-y-0.5',
    quiet: 'gap-2 pl-1.5 pr-3.5 py-1.5 rounded-full border text-sm text-muted-foreground hover:text-foreground hover:border-[hsl(var(--ember))]',
  };
  return (
    <button type="button" onClick={() => openStory({ p, projectId, onSave, saved })} aria-pressed={open}
      aria-label={`${label}: ${p.title}`} className={`group inline-flex items-center transition-all ${styles[variant]} ${className}`} data-testid={`button-listen-${p.id}`}>
      <span className={`grid place-items-center rounded-full bg-[hsl(var(--ember))] text-[hsl(197_60%_6%)] ${variant === 'quiet' ? 'h-6 w-6' : 'h-9 w-9'} transition-transform group-hover:scale-105`}>
        <Headphones size={variant === 'quiet' ? 12 : 16} />
      </span>
      <span className={variant === 'quiet' ? '' : 'font-display italic text-lg leading-none'}>{open ? 'Story is open' : label}</span>
    </button>
  );
}
