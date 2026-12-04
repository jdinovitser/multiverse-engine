import { Link } from 'wouter';
import type { Character, Team } from '../lib/models';
import { selectedComicCastIds, type ComicCastSelection } from '../lib/comic-selection';

export function ComicCastPicker({ characters, teams, value, onChange }: {
  characters: Character[]; teams: Team[]; value: ComicCastSelection; onChange: (selection: ComicCastSelection) => void;
}) {
  const ids = selectedComicCastIds(value.characterIds, value.teamIds, teams);
  const members = ids.map(id => characters.find(c => c.id === id)).filter((c): c is Character => Boolean(c));
  const toggle = (key: 'characterIds' | 'teamIds', id: string) => onChange({
    ...value, starterCast: false,
    [key]: value[key].includes(id) ? value[key].filter(x => x !== id) : [...value[key], id],
  });
  return (
    <section className="rounded-xl border border-[hsl(var(--orange)/.45)] p-4 md:p-5" aria-labelledby="comic-cast-heading" data-testid="comic-cast-picker">
      <h2 id="comic-cast-heading" className="display text-xl font-bold">Who is in your comic?</h2>
      <p className="mt-2 text-sm text-muted-foreground">Load your saved characters, a whole team, or both. Team members are added automatically; nobody is included twice.</p>
      <fieldset className="mt-5">
        <legend className="field-label">Your characters</legend>
        {characters.length ? <div className="grid gap-2 sm:grid-cols-2">
          {characters.map(c => <label key={c.id} className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 text-sm transition-colors ${value.characterIds.includes(c.id) ? 'border-[hsl(var(--orange))] bg-[hsl(var(--orange)/.08)]' : 'border-border hover:border-foreground/50'}`}>
            <input type="checkbox" className="mt-1 h-4 w-4 shrink-0 accent-[hsl(22_88%_56%)]" checked={value.characterIds.includes(c.id)} onChange={() => toggle('characterIds', c.id)} data-testid={`check-character-${c.id}`} />
            <span className="min-w-0 break-words"><strong>{c.name}</strong><span className="block text-xs text-muted-foreground">{c.category}</span></span>
          </label>)}
        </div> : <p className="text-sm text-muted-foreground">No saved characters yet. <Link href="/create" className="underline underline-offset-4">Create a character</Link>, or use the starter cast below.</p>}
      </fieldset>
      <fieldset className="mt-5">
        <legend className="field-label">Your teams</legend>
        {teams.length ? <div className="space-y-2">
          {teams.map(t => <label key={t.id} className={`flex items-start gap-3 rounded-lg border p-3 text-sm ${!t.members.length ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'} ${value.teamIds.includes(t.id) ? 'border-[hsl(var(--orange))] bg-[hsl(var(--orange)/.08)]' : 'border-border hover:border-foreground/50'}`}>
            <input type="checkbox" className="mt-1 h-4 w-4 shrink-0 accent-[hsl(22_88%_56%)]" checked={value.teamIds.includes(t.id)} disabled={!t.members.length} onChange={() => toggle('teamIds', t.id)} data-testid={`check-team-${t.id}`} />
            <span className="min-w-0 break-words"><strong>{t.name}</strong><span className="ml-2 text-xs text-muted-foreground">{t.members.length} member{t.members.length === 1 ? '' : 's'}</span>
              <span className="mt-1 block text-xs text-muted-foreground">{t.members.length ? t.members.map(m => characters.find(c => c.id === m.characterId)?.name || 'Missing character').join(', ') : 'Add members in Team Builder before using this team.'}</span>
            </span>
          </label>)}
        </div> : <p className="text-sm text-muted-foreground">No saved teams yet. <Link href="/teams" className="underline underline-offset-4">Open Team Builder</Link> to assemble one.</p>}
      </fieldset>
      <label className="mt-5 flex cursor-pointer items-start gap-3 border-t border-border pt-4 text-sm">
        <input type="checkbox" className="mt-1 h-4 w-4 shrink-0 accent-[hsl(22_88%_56%)]" checked={value.starterCast} onChange={e => onChange({ characterIds: [], teamIds: [], starterCast: e.target.checked })} data-testid="check-starter-cast" />
        <span>Use an original starter cast instead<span className="mt-1 block text-xs text-muted-foreground">Rowan and Pip will live only in this comic, not in your saved character library.</span></span>
      </label>
      <div className="mt-4 rounded-lg bg-background/50 p-3 text-sm" aria-live="polite" data-testid="text-selected-cast">
        {value.starterCast ? <p><strong>Cast:</strong> Rowan and Pip · 2 characters</p> : <>
          <p><strong>{members.length} / 8 characters selected</strong></p>
          {members.length > 0 ? <p className="mt-1 break-words text-muted-foreground">{members.map(c => c.name).join(' · ')}</p> : <p className="mt-1 text-muted-foreground">Select characters or a team above to load your cast.</p>}
          {members.length > 8 && <p className="mt-2 text-[hsl(356_80%_72%)]">Choose a smaller team or remove selections. One comic supports up to eight unique characters.</p>}
        </>}
        <p className="mt-2 text-xs text-muted-foreground">Their appearance, abilities, limitations, relationships and team roles are copied into the comic. Later library edits will not change a saved book.</p>
      </div>
    </section>
  );
}
