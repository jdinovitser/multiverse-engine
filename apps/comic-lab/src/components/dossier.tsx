import { useState } from 'react';
import { Pencil, RefreshCw, Save, X, ChevronDown } from 'lucide-react';
import { DOSSIER_SECTIONS, type Character, type DossierSection } from '../lib/models';
import { TextArea, Notice } from './kit';

const LETTERS = 'ABCDEFGHIJKL';

/** Full 12-section dossier with per-section edit + regenerate. Handlers return true on success. */
export function DossierSections({ character, onSave, onRegenerate }: {
  character: Character;
  onSave: (key: DossierSection, text: string) => boolean | string;
  onRegenerate: (key: DossierSection) => boolean | string;
}) {
  const keys = Object.keys(DOSSIER_SECTIONS) as DossierSection[];
  return (
    <div className="space-y-3">
      {keys.map((k, i) => <Section key={k} letter={LETTERS[i]} k={k} text={character.dossier[k]} onSave={onSave} onRegenerate={onRegenerate} />)}
    </div>
  );
}

function Section({ k, letter, text, onSave, onRegenerate }: { k: DossierSection; letter: string; text: string; onSave: (k: DossierSection, t: string) => boolean | string; onRegenerate: (k: DossierSection) => boolean | string }) {
  const [open, setOpen] = useState(true);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(text);
  const [msg, setMsg] = useState<{ kind: 'error' | 'ok'; t: string } | null>(null);
  const handle = (r: boolean | string, ok: string) => {
    if (r === true) { setMsg({ kind: 'ok', t: ok }); setTimeout(() => setMsg(null), 2400); return true; }
    setMsg({ kind: 'error', t: typeof r === 'string' ? r : 'That change could not be saved. Your text is still here.' }); return false;
  };
  return (
    <section className="panel overflow-hidden" aria-labelledby={`sec-${k}`} data-testid={`section-${k}`}>
      <div className="flex items-center gap-3 border-b border-border/60 px-4 py-3">
        <span className="display grid h-8 w-8 shrink-0 place-items-center rounded-md border border-[hsl(22_88%_56%/.5)] text-sm font-bold" style={{ color: 'hsl(var(--orange))' }}>{letter}</span>
        <button className="flex flex-1 items-center gap-2 text-left" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls={`body-${k}`}>
          <h3 id={`sec-${k}`} className="display text-lg font-bold">{DOSSIER_SECTIONS[k]}</h3>
          <ChevronDown className={`h-4 w-4 text-muted-foreground transition-transform ${open ? '' : '-rotate-90'}`} aria-hidden />
        </button>
        {!editing && (
          <div className="flex gap-1">
            <button className="btn btn-ghost btn-sm" aria-label={`Edit ${DOSSIER_SECTIONS[k]} section`} onClick={() => { setDraft(text); setEditing(true); setOpen(true); }} data-testid={`button-edit-${k}`}><Pencil className="h-4 w-4" /><span className="hidden sm:inline">Edit</span></button>
            <button className="btn btn-ghost btn-sm" aria-label={`Regenerate ${DOSSIER_SECTIONS[k]} section`} onClick={() => handle(onRegenerate(k), 'Section regenerated. The previous version is in history.')} data-testid={`button-regen-${k}`}><RefreshCw className="h-4 w-4" /><span className="hidden sm:inline">Regenerate</span></button>
          </div>
        )}
      </div>
      {open && (
        <div id={`body-${k}`} className="px-4 py-4 md:px-6">
          {editing ? (
            <div className="space-y-3">
              <label htmlFor={`edit-${k}`} className="sr-only">Edit {DOSSIER_SECTIONS[k]}</label>
              <TextArea id={`edit-${k}`} rows={10} value={draft} onChange={(e) => setDraft(e.target.value)} className="prose-lab !text-base" data-testid={`input-${k}`} />
              <div className="flex gap-2">
                <button className="btn btn-primary btn-sm" onClick={() => { if (handle(onSave(k, draft), 'Section saved.')) setEditing(false); }} data-testid={`button-save-${k}`}><Save className="h-4 w-4" />Save section</button>
                <button className="btn btn-sm" onClick={() => { setEditing(false); setMsg(null); }}><X className="h-4 w-4" />Cancel</button>
              </div>
            </div>
          ) : (
            <p className="prose-lab">{text || <span className="italic text-muted-foreground">This section is empty. Edit it or regenerate it.</span>}</p>
          )}
          {msg && <div className="mt-3"><Notice kind={msg.kind}>{msg.t}</Notice></div>}
        </div>
      )}
    </section>
  );
}
