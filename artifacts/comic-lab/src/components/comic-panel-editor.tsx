import { useEffect, useRef, useState } from 'react';
import { History, Plus, RotateCcw, Save, Trash2, X } from 'lucide-react';
import { BACKGROUNDS, CAMERAS, PROPS, type ComicBook, type ComicPanel, type ComicDialogue, type PanelPatch } from '@/lib/comic-models';
import { Field, TextArea, TextInput, Select, fmtTime, useUnsavedWarning } from '@/components/kit';

type Draft = Pick<ComicPanel, 'scene' | 'setting' | 'background' | 'camera' | 'prop' | 'narration' | 'soundEffect' | 'dialogue'>;
const draftOf = (p: ComicPanel): Draft => ({ scene: p.scene, setting: p.setting, background: p.background, camera: p.camera, prop: p.prop, narration: p.narration, soundEffect: p.soundEffect, dialogue: p.dialogue.map(d => ({ ...d })) });

/** Edits one panel. Nothing is saved until "Save panel"; the parent commits with revisePanel. */
export function PanelEditor({ book, panel, onSave, onRedraw, onClose }: {
  book: ComicBook; panel: ComicPanel; onSave: (patch: PanelPatch) => boolean; onRedraw: () => void; onClose: () => void;
}) {
  const [draft, setDraft] = useState<Draft>(() => draftOf(panel));
  const [showHist, setShowHist] = useState(false);
  const dirty = JSON.stringify(draft) !== JSON.stringify(draftOf(panel));
  const dialog = useRef<HTMLDivElement>(null);
  useUnsavedWarning(dirty);
  useEffect(() => {
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialog.current?.querySelector<HTMLElement>('button')?.focus();
    return () => { document.body.style.overflow = overflow; previous?.focus(); };
  }, []);
  const present = panel.actors.map(a => book.cast.find(c => c.id === a.characterId)).filter(Boolean) as ComicBook['cast'];
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setDraft(d => ({ ...d, [k]: v }));
  const setLine = (i: number, patch: Partial<ComicDialogue>) => set('dialogue', draft.dialogue.map((d, j) => j === i ? { ...d, ...patch } : d));
  const close = () => { if (!dirty || window.confirm('Close without saving your panel edits?')) onClose(); };
  const addLine = () => present[0] && set('dialogue', [...draft.dialogue, { id: `line-${globalThis.crypto.randomUUID()}`, characterId: present[0].id, kind: 'speech', text: '' }]);
  const empty = draft.dialogue.some(d => !d.text.trim()) || !draft.scene.trim();

  return (
    <div ref={dialog} className="fixed inset-0 z-50 flex justify-end bg-[hsl(262_40%_4%/.6)]" role="dialog" aria-modal="true" aria-labelledby="pe-title" onKeyDown={e => {
      if (e.key === 'Escape') { e.preventDefault(); close(); }
      if (e.key === 'Tab') {
        const targets = Array.from(dialog.current?.querySelectorAll<HTMLElement>('button:not(:disabled),input:not(:disabled),textarea:not(:disabled),select:not(:disabled),a[href]') || []);
        const first = targets[0], last = targets.at(-1);
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last?.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus(); }
      }
    }}>
      <div className="rise flex h-full w-full max-w-xl flex-col overflow-y-auto border-l border-border bg-[hsl(262_24%_9%)] p-5 md:p-7">
        <div className="mb-5 flex items-start justify-between gap-3">
          <div><p className="eyebrow" style={{ color: 'hsl(var(--orange))' }}>Edit panel {panel.order}</p><h2 id="pe-title" className="display mt-1 text-2xl font-bold">Words, scene and camera</h2>
            <p className="mt-1 text-sm text-muted-foreground">Saving records the previous version in this panel's history. Other panels stay exactly as they are.</p></div>
          <button className="btn btn-ghost btn-sm" onClick={close} aria-label="Close editor" data-testid="button-close-editor"><X className="h-5 w-5" /></button>
        </div>
        <form className="space-y-5" onSubmit={e => { e.preventDefault(); if (!empty && onSave(draft)) onClose(); }}>
          <Field label="Narration box" id="pe-narr"><TextArea id="pe-narr" rows={2} value={draft.narration} onChange={e => set('narration', e.target.value)} data-testid="input-panel-narration" /></Field>
          <fieldset className="space-y-3"><legend className="field-label">Dialogue, in reading order</legend>
            {draft.dialogue.length === 0 && <p className="text-sm text-muted-foreground">No balloons in this panel.</p>}
            {draft.dialogue.map((d, i) => (
              <div key={d.id} className="rounded-lg border border-border p-3" data-testid={`row-dialogue-${i}`}>
                <div className="mb-2 flex flex-wrap gap-2">
                  <label className="sr-only" htmlFor={`pe-sp-${i}`}>Speaker</label>
                  <Select id={`pe-sp-${i}`} className="!w-auto flex-1" value={d.characterId} onChange={e => setLine(i, { characterId: e.target.value })} data-testid={`select-speaker-${i}`}>{present.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</Select>
                  <label className="sr-only" htmlFor={`pe-kind-${i}`}>Balloon type</label>
                  <Select id={`pe-kind-${i}`} className="!w-auto" value={d.kind} onChange={e => setLine(i, { kind: e.target.value as ComicDialogue['kind'] })} data-testid={`select-kind-${i}`}><option value="speech">Speech</option><option value="thought">Thought</option><option value="shout">Shout</option></Select>
                  <button type="button" className="btn btn-ghost btn-sm" aria-label="Remove line" onClick={() => set('dialogue', draft.dialogue.filter((_, j) => j !== i))}><Trash2 className="h-4 w-4" /></button>
                </div>
                <label className="sr-only" htmlFor={`pe-line-${i}`}>Line</label>
                <TextArea id={`pe-line-${i}`} rows={2} value={d.text} onChange={e => setLine(i, { text: e.target.value })} data-testid={`input-dialogue-${i}`} />
                {d.text.length > 160 && <p className="mt-1 text-xs text-muted-foreground">Long line: it will continue across {Math.ceil(d.text.length / 160)} balloons.</p>}
              </div>
            ))}
            <button type="button" className="btn btn-sm" onClick={addLine} disabled={draft.dialogue.length >= 20 || !present.length} data-testid="button-add-line"><Plus className="h-4 w-4" />Add a line</button>
          </fieldset>
          <Field label="Scene" id="pe-scene"><TextArea id="pe-scene" rows={3} value={draft.scene} onChange={e => set('scene', e.target.value)} data-testid="input-panel-scene" /></Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Setting name" id="pe-set"><TextInput id="pe-set" value={draft.setting} onChange={e => set('setting', e.target.value)} /></Field>
            <Field label="Background" id="pe-bg"><Select id="pe-bg" value={draft.background} onChange={e => set('background', e.target.value as Draft['background'])} data-testid="select-background">{BACKGROUNDS.map(b => <option key={b}>{b}</option>)}</Select></Field>
            <Field label="Camera" id="pe-cam"><Select id="pe-cam" value={draft.camera} onChange={e => set('camera', e.target.value as Draft['camera'])} data-testid="select-camera">{CAMERAS.map(b => <option key={b}>{b}</option>)}</Select></Field>
            <Field label="Prop" id="pe-prop"><Select id="pe-prop" value={draft.prop} onChange={e => set('prop', e.target.value as Draft['prop'])} data-testid="select-prop">{PROPS.map(b => <option key={b}>{b}</option>)}</Select></Field>
            <Field label="Sound effect" id="pe-sfx" hint="Up to 40 characters"><TextInput id="pe-sfx" maxLength={40} value={draft.soundEffect} onChange={e => set('soundEffect', e.target.value)} /></Field>
          </div>
          {empty && <p className="text-sm text-[hsl(356_80%_72%)]">Every balloon needs words, and the scene cannot be empty.</p>}
          <div className="sticky bottom-0 -mx-1 flex flex-wrap gap-2 bg-[hsl(262_24%_9%)] px-1 py-3">
            <button type="submit" className="btn btn-primary" disabled={!dirty || empty} data-testid="button-save-panel"><Save className="h-4 w-4" />Save panel</button>
            <button type="button" className="btn" onClick={onRedraw} disabled={dirty} title={dirty ? 'Save or reset your edits first' : undefined} data-testid="button-redraw-panel"><RotateCcw className="h-4 w-4" />Redraw pose and camera</button>
            {dirty && <button type="button" className="btn btn-ghost" onClick={() => setDraft(draftOf(panel))}>Reset</button>}
          </div>
        </form>
        {panel.history.length > 0 && (
          <div className="mt-4 border-t border-border pt-4">
            <button className="btn btn-ghost btn-sm" aria-expanded={showHist} onClick={() => setShowHist(h => !h)} data-testid="button-panel-history"><History className="h-4 w-4" />Earlier versions ({panel.history.length})</button>
            {showHist && <ol className="mt-3 space-y-2">{[...panel.history].reverse().map(h => (
              <li key={h.id} className="rounded-lg border border-border p-3 text-sm">
                <p className="eyebrow">{fmtTime(h.createdAt)}</p><p className="mt-1 line-clamp-2">{h.snapshot.narration || h.snapshot.scene}</p>
                <button className="btn btn-sm mt-2" onClick={() => setDraft(draftOf({ ...panel, ...h.snapshot }))}>Load into editor</button>
              </li>))}</ol>}
          </div>
        )}
      </div>
    </div>
  );
}
