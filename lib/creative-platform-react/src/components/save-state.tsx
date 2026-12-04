import { useState } from 'react';
import { Copy, RefreshCw, RotateCcw } from 'lucide-react';
import type { Exploration } from '../hooks/use-exploration';

const TEXT: Record<Exploration['status'], string> = {
  unsaved: 'Not saved yet', changed: 'Unsaved changes', saving: 'Saving...', saved: 'Kept in your multiverse', error: 'Save failed', conflict: 'Changed elsewhere. Nothing was overwritten.',
};

/** Save status with recovery controls. Visible before and after a session exists. */
export function SaveState({ ex, lab, compact }: { ex: Exploration; lab?: boolean; compact?: boolean }) {
  const [busy, setBusy] = useState<string | null>(null);
  const run = (k: string, fn: () => Promise<unknown>) => { setBusy(k); fn().catch(e=>ex.setError(e instanceof Error?e.message:'The recovery action failed. Your existing work was not changed.')).finally(() => setBusy(null)); };
  const st = ex.status;
  const bad = st === 'error' || st === 'conflict';
  const btn = `inline-flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-full disabled:opacity-50 ${lab ? 'border-2 border-border bg-card hover:bg-secondary' : 'border hover:border-primary'}`;
  return (
    <div className="flex flex-wrap items-center gap-2" aria-live="polite">
      <span className={`kicker inline-flex items-center gap-2 ${st === 'saved' ? 'text-accent' : bad ? 'text-destructive' : 'text-muted-foreground'}`} data-testid="status-save">
        <span className={`h-2 w-2 rounded-full ${st === 'saved' ? 'bg-accent' : st === 'saving' || st === 'changed' ? 'bg-primary' : bad ? 'bg-destructive' : 'bg-muted-foreground'}`} />
        {ex.loading ? 'Loading your work...' : TEXT[st]}
      </span>
      {st === 'error' && ex.projectId && <button className={btn} disabled={!!busy} onClick={() => run('retry', () => ex.save())} data-testid="button-retry-save"><RefreshCw size={12} /> Retry save</button>}
      {st === 'conflict' && (
        <>
          <button className={btn} disabled={!!busy} onClick={() => run('copy', ex.recoverCopy)} data-testid="button-recover-copy"><Copy size={12} /> {busy === 'copy' ? 'Saving copy...' : 'Keep mine as a copy'}</button>
          <button className={btn} disabled={!!busy} onClick={() => run('reload', ex.reloadLatest)} data-testid="button-reload-latest"><RotateCcw size={12} /> {busy === 'reload' ? 'Loading...' : 'Load the newer version'}</button>
        </>
      )}
      {!compact && ex.error && <p role="alert" className="basis-full text-sm text-destructive" data-testid="text-session-error">{ex.error}</p>}
    </div>
  );
}
