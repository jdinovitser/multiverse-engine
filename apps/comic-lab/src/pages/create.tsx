import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'wouter';
import { Shuffle, Wand2, ChevronDown, Save, RotateCcw } from 'lucide-react';
import { useLab } from '../hooks/use-lab';
import { CATEGORIES, emptyInput, type Character, type CharacterInput, type DossierSection } from '../lib/models';
import { generateCharacter, regenerateSection, inspire } from '../lib/engine';
import { putCharacter } from '../lib/storage';
import { useSeo, PageHeader, Field, TextInput, TextArea, Select, Notice, CategoryChip, errMsg, useUnsavedWarning } from '../components/kit';
import { DossierSections } from '../components/dossier';
import { Sigil } from '../components/sigil';
import { CreationBar } from '../components/creation-bar';

const OPTIONAL: [keyof CharacterInput, string, string][] = [
  ['species', 'Species or type', 'e.g. moth-folk, retired comet'], ['personality', 'Personality', 'e.g. polite, chronically suspicious'],
  ['appearance', 'Appearance', 'e.g. wears seven scarves, none of them theirs'], ['home', 'Origin or home dimension', 'e.g. the Lint Between Worlds'],
  ['abilities', 'Special abilities', 'e.g. can pause rain'], ['habits', 'Unusual habits', 'e.g. apologises to doors'],
  ['motivation', 'Motivation', 'e.g. wants to be invited to one party'], ['fear', 'Fears', 'e.g. silence after a joke'],
  ['alignment', 'Moral alignment', 'e.g. good, but late'],
];

export default function Create() {
  useSeo('Create a character', 'Invent an original character and generate a complete twelve-section dossier you can edit.');
  const { commit } = useLab();
  const [, navigate] = useLocation();
  const [input, setInput] = useState<CharacterInput>(emptyInput);
  const [customCat, setCustomCat] = useState(false);
  const [more, setMore] = useState(false);
  const [preview, setPreview] = useState<Character | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [genInput, setGenInput] = useState<string | null>(null);
  const stale = !!preview && genInput !== null && genInput !== JSON.stringify(input);
  const saved = useRef(false);
  const resultRef = useRef<HTMLDivElement>(null);
  useUnsavedWarning(!!preview || input.concept.length > 0);

  useEffect(() => {
    const raw = new URLSearchParams(window.location.search).get('inspiration');
    const n = raw === null || raw.trim() === '' ? NaN : Number(raw);
    if (raw !== null) {
      if (!Number.isFinite(n)) { setError('That inspiration link was not valid, so the studio started blank.'); return; }
      try { const ins = inspire(Math.abs(Math.trunc(n))); setInput({ ...emptyInput(), ...ins }); setNote('Starting point loaded from Inspiration. Change anything you like.'); }
      catch (e) { setError(errMsg(e)); }
    }
  }, []);

  const set = (k: keyof CharacterInput, v: string) => setInput((p) => ({ ...p, [k]: v }));
  const surprise = () => {
    try { const ins = inspire(); setInput((p) => ({ ...p, ...ins, name: p.name || ins.name })); setCustomCat(!(CATEGORIES as readonly string[]).includes(ins.category)); setNote('Surprise ingredients added. Your name was kept if you had one.'); setError(null); }
    catch (e) { setError(errMsg(e)); }
  };
  const generate = () => {
    if (input.concept.trim().length < 3) { setError('Give the concept at least three characters, even a strange half-sentence works.'); return; }
    try {
      if (preview && !window.confirm('Generate a new dossier? The current unsaved dossier, including any section edits, will be replaced.')) return;
      setPreview(generateCharacter(input, Date.now())); setGenInput(JSON.stringify(input)); setError(null); setNote(null);
      setTimeout(() => resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
    } catch (e) { setError(errMsg(e)); }
  };
  const save = () => {
    if (!preview || saved.current) return;
    if (stale) { setError('Your inputs changed after this dossier was generated. Generate again to apply them, or undo the changes.'); return; }
    const ok = commit((d) => putCharacter(d, preview, 'Created in studio'));
    if (ok) { saved.current = true; navigate(`/characters/${preview.id}`); }
    else setError('Saving failed. Your draft and dossier are still here; see the message at the top of the page.');
  };
  const onSave = (k: DossierSection, t: string) => { setPreview((p) => p && { ...p, dossier: { ...p.dossier, [k]: t } }); return true; };
  const onRegen = (k: DossierSection) => {
    try { setPreview((p) => p && regenerateSection(p, k, Date.now())); return true; } catch (e) { return errMsg(e); }
  };

  return (
    <div className="creation-workspace">
      <PageHeader eyebrow="Character studio" title="Bring someone strange to life.">
        Enter a concept, press Create character, then review and save the result. Optional details are not required. Built-in templates use keywords—not AI or open-ended language understanding.
      </PageHeader>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <form id="character-form" className="panel space-y-5 p-5 md:p-7" onSubmit={(e) => { e.preventDefault(); generate(); }} aria-label="Character inputs">
          {note && <Notice kind="info">{note}</Notice>}
          <div className="grid gap-5 md:grid-cols-2">
            <Field label="Character name (optional)" id="name"><TextInput id="name" value={input.name} onChange={(e) => set('name', e.target.value)} placeholder="Leave blank and the lab will name them" data-testid="input-name" /></Field>
            <Field label="Category" id="category">
              {customCat ? (
                <div className="flex gap-2"><TextInput id="category" value={input.category} onChange={(e) => set('category', e.target.value)} placeholder="Invent a category" data-testid="input-category-custom" />
                  <button type="button" className="btn btn-sm" onClick={() => { setCustomCat(false); set('category', 'Monster'); }}>List</button></div>
              ) : (
                <Select id="category" value={input.category} onChange={(e) => { if (e.target.value === '__custom') { setCustomCat(true); set('category', ''); } else set('category', e.target.value); }} data-testid="select-category">
                  {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  <option value="__custom">Invent my own category...</option>
                </Select>
              )}
            </Field>
          </div>
          <Field label="Initial concept (required)" id="concept" hint="One or two sentences. Minimum three characters.">
            <TextArea id="concept" rows={3} value={input.concept} onChange={(e) => set('concept', e.target.value)} placeholder="A monster who collects forgotten dreams..." required minLength={3} data-testid="input-concept" />
          </Field>
          <div>
            <button type="button" className="btn btn-ghost btn-sm -ml-2" onClick={() => setMore((m) => !m)} aria-expanded={more} aria-controls="more-fields" data-testid="button-more-fields">
              <ChevronDown className={`h-4 w-4 transition-transform ${more ? '' : '-rotate-90'}`} />{more ? 'Hide' : 'Add'} optional details
            </button>
            {more && (
              <div id="more-fields" className="rise mt-4 grid gap-5 md:grid-cols-2">
                {OPTIONAL.map(([k, label, ph]) => (
                  <Field key={k} label={label} id={k}><TextInput id={k} value={input[k]} onChange={(e) => set(k, e.target.value)} placeholder={ph} data-testid={`input-${k}`} /></Field>
                ))}
              </div>
            )}
          </div>
          {error && <Notice>{error}</Notice>}
          <div className="flex flex-wrap gap-3 border-t border-border/60 pt-5">
            <button type="submit" className="btn btn-primary" data-testid="button-generate"><Wand2 className="h-4 w-4" />{preview ? 'Recreate character preview' : 'Create character'}</button>
            <button type="button" className="btn" onClick={surprise} data-testid="button-surprise"><Shuffle className="h-4 w-4" />Surprise me</button>
            <button type="button" className="btn btn-ghost" onClick={() => { if (window.confirm('Clear every field and the unsaved dossier?')) { setInput(emptyInput()); setPreview(null); setGenInput(null); setCustomCat(false); setError(null); } }} data-testid="button-reset"><RotateCcw className="h-4 w-4" />Start over</button>
          </div>
        </form>
        <aside className="panel halftone hidden flex-col items-center justify-center p-6 text-center lg:flex" aria-label="Live portrait">
          <Sigil name={input.name || input.concept || 'unnamed'} category={input.category || 'Something Else'} size={180} className="float" />
          <p className="display mt-4 text-xl font-bold">{input.name || 'Unnamed subject'}</p>
          <div className="mt-2"><CategoryChip category={input.category || 'Something Else'} /></div>
          <p className="mt-4 text-sm text-muted-foreground">Portrait sigils are drawn from the name and category. Change either to see a new one.</p>
        </aside>
      </div>

      {preview && (
        <div ref={resultRef} className="rise mt-12 scroll-mt-24" aria-live="polite">
          <div className="panel panel-ink mb-6 flex flex-col gap-5 p-6 md:flex-row md:items-center">
            <Sigil name={preview.name} category={preview.category} size={110} />
            <div className="flex-1">
              <p className="eyebrow">Unsaved dossier preview</p>
              <h2 className="display mt-1 text-3xl font-extrabold md:text-4xl" data-testid="text-preview-name">{preview.name}</h2>
              <p className="mt-1 text-muted-foreground">{preview.alias}</p>
              {preview.quote && <p className="prose-lab mt-3 italic">"{preview.quote}"</p>}
            </div>
            <button className="btn btn-primary !min-h-12" disabled={stale} onClick={save} data-testid="button-save-character"><Save className="h-4 w-4" />Save character</button>
          </div>
          {stale && <div className="mb-4"><Notice kind="info">Your form changed. Press Recreate character preview to use the latest entries before saving.</Notice></div>}
          <DossierSections character={preview} onSave={onSave} onRegenerate={onRegen} />
          <div className="mt-6 flex justify-end"><button className="btn btn-primary" disabled={stale} onClick={save}><Save className="h-4 w-4" />Save character</button></div>
        </div>
      )}
      <CreationBar form="character-form" label={preview ? 'Recreate character preview' : 'Create character'} error={error} />
    </div>
  );
}
