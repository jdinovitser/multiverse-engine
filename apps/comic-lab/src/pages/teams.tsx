import { useEffect, useState } from 'react';
import { Link } from 'wouter';
import { Plus, Wand2, Save, Trash2, Pencil, Crown, X } from 'lucide-react';
import { useLab } from '../hooks/use-lab';
import type { Team, TeamMembership } from '../lib/models';
import { generateTeam } from '../lib/engine';
import { upsertItem, removeTeam } from '../lib/storage';
import { useSeo, PageHeader, Field, TextInput, TextArea, Select, Notice, EmptyState, NavLinkBtn, errMsg, fmtDate, useUnsavedWarning } from '../components/kit';
import { Sigil } from '../components/sigil';
import { CreationBar } from '../components/creation-bar';

const PROFILE: [keyof Team, string][] = [['origin', 'Team origin'], ['strengths', 'Strengths'], ['weaknesses', 'Weaknesses'], ['chemistry', 'Chemistry'], ['conflicts', 'Conflicts']];

type Draft = { base: Team | null; name: string; description: string; objective: string; members: TeamMembership[]; leaderId: string };

export default function Teams() {
  useSeo('Team builder', 'Assemble your saved characters into alliances, clans and questionable secret societies.');
  const { data, commit } = useLab();
  const [selected, setSelected] = useState<string | null>(() => new URLSearchParams(window.location.search).get('team'));
  const [draft, setDraft] = useState<Draft | null>(null);
  const [gen, setGen] = useState<Team | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);
  useUnsavedWarning(!!draft);
  useEffect(() => { if (ok) { const t = setTimeout(() => setOk(null), 2600); return () => clearTimeout(t); } return undefined; }, [ok]);

  const team = data.teams.find((t) => t.id === selected) ?? null;
  const nameOf = (id: string) => data.characters.find((c) => c.id === id)?.name ?? 'Former member';
  const startNew = () => { setDraft({ base: null, name: '', description: '', objective: '', members: [], leaderId: '' }); setGen(null); setErr(null); };
  const startEdit = (t: Team) => { setDraft({ base: t, name: t.name, description: t.description, objective: t.objective, members: t.members, leaderId: t.leaderId }); setGen(t); setErr(null); };
  const toggle = (id: string) => draft && setDraft({ ...draft, members: draft.members.some((m) => m.characterId === id) ? draft.members.filter((m) => m.characterId !== id) : [...draft.members, { characterId: id, role: '' }], leaderId: draft.leaderId === id ? '' : draft.leaderId });
  const generate = () => {
    if (!draft) return;
    if (!draft.name.trim()) return setErr('Give the team a name.');
    if (!draft.members.length) return setErr('Choose at least one member.');
    if (!draft.members.some((m) => m.characterId === draft.leaderId)) return setErr('Choose a leader from the selected members.');
    try {
      const g = generateTeam({ name: draft.name, description: draft.description, objective: draft.objective, members: draft.members, leaderId: draft.leaderId }, data.characters, data.universe.relationships);
      setGen(draft.base ? { ...g, id: draft.base.id, createdAt: draft.base.createdAt } : g);
      setDraft({ ...draft, description: draft.description.trim() ? draft.description : g.description, objective: draft.objective.trim() ? draft.objective : g.objective });
      setErr(null);
    } catch (e) { setErr(errMsg(e)); }
  };
  const save = () => {
    if (!draft || !gen) return;
    const t: Team = { ...gen, name: draft.name, description: draft.description, objective: draft.objective, members: draft.members, leaderId: draft.leaderId, updatedAt: new Date().toISOString() };
    if (!t.name.trim() || !t.members.some((m) => m.characterId === t.leaderId)) return setErr('A name and a leader who is a member are required.');
    if (commit((d) => ({ ...d, teams: upsertItem(d.teams, t) }))) { setSelected(t.id); setDraft(null); setGen(null); setOk('Team saved.'); }
    else setErr('Saving failed. Your team draft is still here.');
  };
  const del = (t: Team) => {
    if (!window.confirm(`Delete the team "${t.name}"?\n\nThe characters stay in your library. Stories keep their written text but no longer link to this team.`)) return;
    if (commit((d) => removeTeam(d, t.id))) { setSelected(null); setOk('Team deleted.'); } else setErr('Delete failed.');
  };

  return (
    <div className={draft ? 'creation-workspace' : undefined}>
      <PageHeader eyebrow="Team builder" title="Assemble your team." actions={<button className="btn btn-primary" disabled={!data.characters.length} onClick={startNew} data-testid="button-new-team"><Plus className="h-4 w-4" />New team</button>}>
        Pick members from your library, crown a leader, give everyone a role. The lab works out the history, chemistry and inevitable arguments.
      </PageHeader>
      {ok && <div className="mb-6"><Notice kind="ok">{ok}</Notice></div>}
      {!data.characters.length ? (
        <EmptyState title="Teams need members" action={<NavLinkBtn href="/create" primary>Create a character</NavLinkBtn>}>Save at least one character before assembling a team.</EmptyState>
      ) : (
        <div className="grid gap-8 lg:grid-cols-[280px_minmax(0,1fr)]">
          <aside aria-label="Saved teams">
            <h2 className="eyebrow mb-3">{data.teams.length} saved teams</h2>
            {data.teams.length === 0 ? <p className="text-sm text-muted-foreground">No teams yet.</p> : (
              <ul className="space-y-2">{data.teams.map((t) => (
                <li key={t.id}><button className={`panel w-full p-4 text-left transition-colors ${selected === t.id && !draft ? 'border-[hsl(22_88%_56%)]' : ''}`} onClick={() => { setSelected(t.id); setDraft(null); }} data-testid={`button-team-${t.id}`}>
                  <p className="display font-bold">{t.name}</p><p className="mt-1 text-xs text-muted-foreground">{t.members.length} members · {fmtDate(t.createdAt)}</p></button></li>))}</ul>
            )}
          </aside>

          <div>
            {draft ? (
              <div className="space-y-6">
                <form id="team-form" className="panel rise space-y-4 p-5 md:p-6" onSubmit={(e) => { e.preventDefault(); generate(); }}>
                  <h2 className="display text-2xl font-bold">{draft.base ? `Edit ${draft.base.name}` : 'New team'}</h2>
                  <Field label="Team name (required)" id="t-name"><TextInput id="t-name" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} data-testid="input-team-name" /></Field>
                  <Field label="Description" id="t-desc"><TextArea id="t-desc" rows={3} value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} /></Field>
                  <Field label="Objective" id="t-obj"><TextInput id="t-obj" value={draft.objective} onChange={(e) => setDraft({ ...draft, objective: e.target.value })} placeholder="What are they trying to do?" /></Field>
                  <fieldset>
                    <legend className="field-label">Members, roles and leader</legend>
                    <ul className="space-y-2">{data.characters.map((c) => { const m = draft.members.find((x) => x.characterId === c.id); return (
                      <li key={c.id} className={`rounded-lg border p-3 ${m ? 'border-[hsl(268_60%_55%/.6)] bg-[hsl(268_50%_30%/.15)]' : 'border-border/60'}`}>
                        <div className="flex flex-wrap items-center gap-3">
                          <label className="flex flex-1 items-center gap-3"><input type="checkbox" className="h-4 w-4 accent-[hsl(22_88%_56%)]" checked={!!m} onChange={() => toggle(c.id)} data-testid={`checkbox-member-${c.id}`} /><Sigil name={c.name} category={c.category} size={32} /><span className="font-medium">{c.name}</span></label>
                          {m && <label className="flex items-center gap-2 text-sm"><input type="radio" name="leader" className="accent-[hsl(22_88%_56%)]" checked={draft.leaderId === c.id} onChange={() => setDraft({ ...draft, leaderId: c.id })} data-testid={`radio-leader-${c.id}`} />Leader</label>}
                        </div>
                        {m && <div className="mt-2"><label htmlFor={`role-${c.id}`} className="sr-only">Role for {c.name}</label><TextInput id={`role-${c.id}`} placeholder="Role, e.g. the only one who reads instructions" value={m.role} onChange={(e) => setDraft({ ...draft, members: draft.members.map((x) => x.characterId === c.id ? { ...x, role: e.target.value } : x) })} /></div>}
                      </li>); })}</ul>
                  </fieldset>
                  {err && <Notice>{err}</Notice>}
                  <div className="flex flex-wrap gap-2 border-t border-border/60 pt-4">
                    <button type="submit" className="btn btn-primary" data-testid="button-generate-team"><Wand2 className="h-4 w-4" />{gen ? 'Recreate team profile' : 'Create team profile'}</button>
                    <button type="button" className="btn" disabled={!gen} onClick={save} data-testid="button-save-team"><Save className="h-4 w-4" />Save team</button>
                    <button type="button" className="btn btn-ghost" onClick={() => { setDraft(null); setGen(null); }}><X className="h-4 w-4" />Cancel</button>
                  </div>
                  {!gen && <p className="text-xs text-muted-foreground">Create a team profile first, then edit any part of it before saving.</p>}
                </form>
                {gen && (
                  <section className="panel rise space-y-4 p-5 md:p-6" aria-label="Editable team profile">
                    <h2 className="display text-2xl font-bold">Team profile <span className="text-sm font-normal text-muted-foreground">(editable)</span></h2>
                    {PROFILE.map(([k, label]) => <Field key={k} label={label} id={`p-${k}`}><TextArea id={`p-${k}`} rows={5} className="prose-lab !text-base" value={String(gen[k])} onChange={(e) => setGen({ ...gen, [k]: e.target.value })} /></Field>)}
                    <button className="btn btn-primary" onClick={save}><Save className="h-4 w-4" />Save team</button>
                  </section>
                )}
              </div>
            ) : team ? (
              <article className="rise space-y-5">
                <header className="panel panel-ink halftone p-6">
                  <p className="eyebrow">Team profile</p>
                  <h2 className="display mt-2 text-4xl font-extrabold" data-testid="text-team-name">{team.name}</h2>
                  {team.description && <p className="prose-lab mt-3">{team.description}</p>}
                  {team.objective && <p className="mt-3"><span className="eyebrow">Objective</span> <span className="ml-2">{team.objective}</span></p>}
                  <div className="mt-5 flex flex-wrap gap-2">
                    <button className="btn" onClick={() => startEdit(team)} data-testid="button-edit-team"><Pencil className="h-4 w-4" />Edit team</button>
                    <Link href={`/stories?team=${team.id}`} className="btn">Write a team story</Link>
                    {team.members.length > 0 && <Link href={`/comics?team=${encodeURIComponent(team.id)}`} className="btn btn-primary" data-testid="link-team-comic">Make a team comic</Link>}
                    <button className="btn btn-danger ml-auto" onClick={() => del(team)} data-testid="button-delete-team"><Trash2 className="h-4 w-4" />Delete</button>
                  </div>
                </header>
                <section className="panel p-5"><h3 className="eyebrow mb-3">Membership</h3>
                  <ul className="grid gap-3 sm:grid-cols-2">{team.members.map((m) => { const c = data.characters.find((x) => x.id === m.characterId); return (
                    <li key={m.characterId} className="flex items-center gap-3 rounded-lg border border-border/60 p-3">
                      {c && <Sigil name={c.name} category={c.category} size={44} />}
                      <div className="min-w-0"><p className="flex items-center gap-1.5 font-semibold">{c ? <Link href={`/characters/${c.id}`} className="hover:underline">{c.name}</Link> : nameOf(m.characterId)}{team.leaderId === m.characterId && <Crown className="h-4 w-4" style={{ color: 'hsl(var(--orange))' }} aria-label="Leader" />}</p>
                        <p className="text-sm text-muted-foreground">{m.role || 'No role assigned'}</p></div></li>); })}</ul>
                  {team.members.length === 0 && <p className="text-sm text-muted-foreground">All members have been deleted. Edit the team to recruit new ones.</p>}
                </section>
                {PROFILE.map(([k, label]) => <section key={k} className="panel p-5"><h3 className="display text-xl font-bold">{label}</h3><p className="prose-lab mt-2">{String(team[k]) || 'Not written yet.'}</p></section>)}
              </article>
            ) : (
              <EmptyState title={data.teams.length ? 'Pick a team' : 'No teams yet'} action={<button className="btn btn-primary" onClick={startNew}><Plus className="h-4 w-4" />Assemble a team</button>}>
                {data.teams.length ? 'Choose a team on the left to read its full profile.' : 'Superhero alliances, monster clans, a book club with a dark secret. Start one.'}
              </EmptyState>
            )}
          </div>
        </div>
      )}
      {draft && data.characters.length > 0 && <CreationBar form="team-form" label={gen ? 'Recreate team profile' : 'Create team profile'} error={err} />}
    </div>
  );
}
