import { useState } from 'react';
import { Bookmark, Download, Flag, History, Printer, RotateCcw, Share2 } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useToast } from '@/hooks/use-toast';
import { conceptSvg, downloadSvg, levelName, timeAgo, type Possibility } from '@/lib/engine';
import type { Exploration } from '@/hooks/use-exploration';
import { SaveState } from './save-state';

export function SessionToolbar({ ex, lab }: { ex: Exploration; lab?: boolean }) {
  const { toast } = useToast();
  const [shareOpen, setShareOpen] = useState(false);
  const [label, setLabel] = useState('');
  if (!ex.session) return null;
  const s = ex.session;
  const btn = `inline-flex items-center gap-2 px-3.5 py-2 text-sm rounded-full transition-colors ${lab ? 'border-2 border-border bg-card hover:bg-secondary' : 'border hover:border-primary hover:text-primary'}`;
  const st = ex.status;
  const [busy, setBusy] = useState(false);

  return (
    <div className="no-print flex flex-wrap items-center gap-2">
      <SaveState ex={ex} lab={lab} compact />
      <button
        className={btn}
        data-testid="button-save-session"
        onClick={() => {
          if (busy) return;
          setBusy(true);
          ex.save().then((ok) => {
            if (ok) toast({ title: lab ? 'Ideas saved' : 'World kept', description: 'Find it any time in My Multiverse.' });
            else toast({ title: 'Not saved', description: ex.error ?? 'Nothing was overwritten. Try again.', variant: 'destructive' });
          }).finally(() => setBusy(false));
        }}
      >
        <Bookmark size={15} /> {busy || st === 'saving' ? 'Saving' : 'Save'}
      </button>
      <Popover>
        <PopoverTrigger asChild>
          <button className={btn} data-testid="button-checkpoints">
            <History size={15} /> {lab ? 'Restore points' : 'Checkpoints'} <span className="font-mono text-xs opacity-70">{s.checkpoints.length}</span>
          </button>
        </PopoverTrigger>
        <PopoverContent className={`w-80 ${lab ? 'lab' : ''}`} align="end">
          <form
            className="flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              ex.checkpoint(label.trim() || undefined);
              setLabel('');
              toast({ title: 'Checkpoint marked', description: 'You can return to this moment.' });
            }}
          >
            <input value={label} onChange={(e) => setLabel(e.target.value)} placeholder="Name this moment" aria-label="Checkpoint name" className="flex-1 bg-transparent border rounded-md px-2.5 py-1.5 text-sm" data-testid="input-checkpoint-label" />
            <button type="submit" className="inline-flex items-center gap-1.5 px-3 rounded-md bg-primary text-primary-foreground text-sm" data-testid="button-create-checkpoint">
              <Flag size={14} /> Mark
            </button>
          </form>
          <ul className="mt-3 max-h-60 overflow-auto space-y-1">
            {s.checkpoints.length === 0 && <li className="text-sm text-muted-foreground py-3">No checkpoints yet. Mark one before you wander somewhere risky.</li>}
            {[...s.checkpoints].reverse().map((c) => (
              <li key={c.id} className="flex items-center justify-between gap-2 py-1.5">
                <div className="min-w-0">
                  <div className="text-sm truncate">{c.label}</div>
                  <div className="kicker !text-[0.58rem] text-muted-foreground">{timeAgo(c.createdAt)}</div>
                </div>
                <button className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded border hover:border-primary" onClick={() => { ex.restore(c.id); toast({ title: 'Restored', description: c.label }); }} data-testid={`button-restore-${c.id}`}>
                  <RotateCcw size={12} /> Restore
                </button>
              </li>
            ))}
          </ul>
        </PopoverContent>
      </Popover>
      <button className={btn} disabled={!ex.selected} onClick={() => setShareOpen(true)} data-testid="button-share">
        <Share2 size={15} /> {lab ? 'Share idea' : 'Share'}
      </button>
      {ex.selected && <ShareDialog p={ex.selected} open={shareOpen} onOpenChange={setShareOpen} lab={lab} />}
      {ex.error && (
        <div role="alert" className="basis-full text-sm text-destructive mt-1" data-testid="text-session-error">
          {ex.error}
        </div>
      )}
    </div>
  );
}

function ShareDialog({ p, open, onOpenChange, lab }: { p: Possibility; open: boolean; onOpenChange: (o: boolean) => void; lab?: boolean }) {
  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className={`max-w-xl ${lab ? 'lab' : ''}`}>
          <DialogHeader>
            <DialogTitle className="font-display text-2xl">Take this world with you</DialogTitle>
            <DialogDescription>A poster of the selected concept, its origin, and its twist.</DialogDescription>
          </DialogHeader>
          <div className="rounded-lg overflow-hidden border max-h-[55vh] overflow-y-auto [&_svg]:w-full [&_svg]:h-auto" dangerouslySetInnerHTML={{ __html: conceptSvg(p) }} />
          <div className="flex flex-wrap gap-2 justify-end">
            <button className="inline-flex items-center gap-2 px-4 py-2 rounded-full border text-sm hover:border-primary" onClick={() => { onOpenChange(false); setTimeout(() => window.print(), 250); }} data-testid="button-print">
              <Printer size={15} /> Print view
            </button>
            <button className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary text-primary-foreground text-sm" onClick={() => downloadSvg(p)} data-testid="button-download-svg">
              <Download size={15} /> Download SVG
            </button>
          </div>
        </DialogContent>
      </Dialog>
      <PrintSheet p={p} />
    </>
  );
}

export function PrintSheet({ p }: { p: Possibility }) {
  return (
    <section className="print-only p-10 font-serif">
      <p className="kicker">Possibility Engine · {p.mode === 'what-if' ? 'What If?' : `Make It Weird · Level ${p.weirdness} ${levelName(p.weirdness)}`}</p>
      <h1 className="text-4xl mt-4 italic">{p.title}</h1>
      <p className="mt-2 font-mono text-sm">Input: "{p.originalInput}"</p>
      <p className="mt-6 text-lg">{p.description}</p>
      <h2 className="mt-6 kicker">The twist</h2>
      <p className="text-xl italic">{p.twist}</p>
      <p className="mt-10 font-mono text-xs">seed {p.seed} · diversity {p.score.diversity} · surprise {p.score.surprise}</p>
    </section>
  );
}
