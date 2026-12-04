import { useState } from 'react';
import { Link } from 'wouter';
import { Download, Plus, Pencil, Trash2, Save, X, Lightbulb, Check } from 'lucide-react';
import { useLab } from '../hooks/use-lab';
import { uid, now, type Location, type CharacterRelationship, type LabData } from '../lib/models';
import { suggestConnection } from '../lib/engine';
import { download, upsertItem } from '../lib/storage';
import { useSeo, PageHeader, Field, TextInput, TextArea, Select, Notice, EmptyState, NavLinkBtn, hueFor, errMsg } from '../components/kit';

type Msg = { kind: 'error' | 'ok'; t: string } | null;
type Event = LabData['universe']['events'][number];

function RelationshipMap({ data }: { data: LabData }) {
  const cs = data.characters.slice(0, 16);
  if (cs.length < 2) return null;
  const R = 140, cx = 180, cy = 170;
  const pos = new Map(cs.map((c, i) => [c.id, { x: cx + R * Math.cos((i / cs.length) * Math.PI * 2 - Math.PI / 2), y: cy + R * Math.sin((i / cs.length) * Math.PI * 2 - Math.PI / 2) }]));
  return (
    <svg viewBox="0 0 360 340" className="mx-auto w-full max-w-md" role="img" aria-label="Relationship map of your characters">
      {data.universe.relationships.map((r) => { const a = pos.get(r.fromId), b = pos.get(r.toId); return a && b ? <line key={r.id} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="hsl(22 88% 56% / .55)" strokeWidth="1.5" strokeDasharray="4 3" /> : null; })}
      {cs.map((c) => { const p = pos.get(c.id)!; return (
        <g key={c.id}><circle cx={p.x} cy={p.y} r="9" fill="hsl(262 30% 8%)" stroke={`hsl(${hueFor(c.category)})`} strokeWidth="2" />
          <text x={p.x} y={p.y + 24} textAnchor="middle" fontSize="10" fill="hsl(36 30% 86%)" fontFamily="DM Sans">{c.name.length > 16 ? c.name.slice(0, 15) + '…' : c.name}</text></g>); })}
    </svg>
  );
}

export default function Universe() {
  useSeo('My universe', 'Worlds, dimensions, shared events and the relationships that tie your characters together.');
  const { data, commit } = useLab();
  const u = data.universe;
  const [meta, setMeta] = useState<{ name: string; description: string } | null>(null);
  const [msg, setMsg] = useState<Msg>(null);
  const flash = (ok: boolean, t: string) => { setMsg(ok ? { kind: 'ok', t } : { kind: 'error', t: 'Not saved. Your text is still in the form.' }); if (ok) setTimeout(() => setMsg(null), 2500); return ok; };

  // Locations
  const [loc, setLoc] = useState<Location | null>(null);
  const saveLoc = () => { if (!loc) return; if (!loc.name.trim()) return; const item = { ...loc, updatedAt: now() };
    if (flash(commit((d) => ({ ...d, universe: { ...d.universe, updatedAt: now(), locations: upsertItem(d.universe.locations, item) } })), 'Place saved.')) setLoc(null); };
  // Events
  const [ev, setEv] = useState<Event | null>(null);
  const saveEv = () => { if (!ev || !ev.title.trim()) return; const item = { ...ev, updatedAt: now() };
    if (flash(commit((d) => ({ ...d, universe: { ...d.universe, updatedAt: now(), events: upsertItem(d.universe.events, item) } })), 'Event saved.')) setEv(null); };
  // Relationships
  const [rel, setRel] = useState<CharacterRelationship | null>(null);
  const [relErr, setRelErr] = useState<string | null>(null);
  const [suggested, setSuggested] = useState(false);
  const newRel = (): CharacterRelationship => { const t = now(); return { id: uid('rel'), createdAt: t, updatedAt: t, fromId: data.characters[0]?.id ?? '', toId: data.characters[1]?.id ?? '', type: '', description: '' }; };
  const suggest = () => { if (!rel) return; const a = data.characters.find((c) => c.id === rel.fromId), b = data.characters.find((c) => c.id === rel.toId);
    if (!a || !b || a.id === b.id) { setRelErr('Choose two different characters first.'); return; }
    try { const s = suggestConnection(a, b); setRel({ ...rel, type: s.type, description: s.description }); setSuggested(true); setRelErr(null); } catch (e) { setRelErr(errMsg(e)); } };
  const saveRel = () => { if (!rel) return; if (rel.fromId === rel.toId || !rel.fromId || !rel.toId) { setRelErr('A relationship needs two different characters.'); return; } if (!rel.type.trim()) { setRelErr('Give the relationship a type, such as rival or old mentor.'); return; }
    const item = { ...rel, updatedAt: now() };
    if (flash(commit((d) => ({ ...d, universe: { ...d.universe, updatedAt: now(), relationships: upsertItem(d.universe.relationships, item) } })), 'Connection saved.')) { setRel(null); setSuggested(false); setRelErr(null); } };
  const delFrom = (key: 'locations' | 'events' | 'relationships', id: string, label: string) => {
    if (!window.confirm(`Delete ${label}? Characters and stories are not affected.`)) return;
    flash(commit((d) => ({ ...d, universe: { ...d.universe, updatedAt: now(), [key]: (d.universe[key] as { id: string }[]).filter((x) => x.id !== id) } })), 'Deleted.');
  };
  const nameOf = (id: string) => data.characters.find((c) => c.id === id)?.name ?? 'Unknown';

  return (
    <div>
      <PageHeader eyebrow="My universe" title={u.name} actions={<>
        <button className="btn" onClick={() => setMeta({ name: u.name, description: u.description })} data-testid="button-edit-universe"><Pencil className="h-4 w-4" />Rename & describe</button>
        <button className="btn" onClick={() => download(JSON.stringify(data, null, 2), 'comic-lab-universe.json', 'application/json')} data-testid="button-export-universe"><Download className="h-4 w-4" />Export universe JSON</button>
      </>}>{u.description || 'Describe the shape of your universe, then fill it with places, events and connections.'}</PageHeader>
      {msg && <div className="mb-6"><Notice kind={msg.kind}>{msg.t}</Notice></div>}
      {meta && (
        <form className="panel rise mb-8 space-y-4 p-5" onSubmit={(e) => { e.preventDefault(); if (!meta.name.trim()) return; if (flash(commit((d) => ({ ...d, universe: { ...d.universe, ...meta, updatedAt: now() } })), 'Universe updated.')) setMeta(null); }}>
          <Field label="Universe name" id="u-name"><TextInput id="u-name" value={meta.name} onChange={(e) => setMeta({ ...meta, name: e.target.value })} required /></Field>
          <Field label="Description" id="u-desc"><TextArea id="u-desc" value={meta.description} onChange={(e) => setMeta({ ...meta, description: e.target.value })} /></Field>
          <div className="flex gap-2"><button className="btn btn-primary" type="submit"><Save className="h-4 w-4" />Save</button><button className="btn" type="button" onClick={() => setMeta(null)}>Cancel</button></div>
        </form>
      )}

      <div className="mb-10 grid gap-6 lg:grid-cols-[1fr_1fr]">
        <section className="panel halftone p-5">
          <h2 className="display text-2xl font-bold">Overview</h2>
          <p className="mt-1 text-sm text-muted-foreground">{data.characters.length} characters · {u.relationships.length} connections · {u.locations.length} places · {u.events.length} events · {data.stories.length} stories</p>
          {data.characters.length < 2 ? <p className="mt-6 text-muted-foreground">Create at least two characters to see the relationship map. <Link href="/create" className="underline">Create one now</Link>.</p> : <RelationshipMap data={data} />}
        </section>

        <section className="panel p-5" aria-labelledby="rel-h">
          <div className="flex items-center justify-between"><h2 id="rel-h" className="display text-2xl font-bold">Relationships</h2>
            <button className="btn btn-sm btn-primary" disabled={data.characters.length < 2} onClick={() => { setRel(newRel()); setSuggested(false); setRelErr(null); }} data-testid="button-add-relationship"><Plus className="h-4 w-4" />Connect</button></div>
          {data.characters.length < 2 && <p className="mt-2 text-sm text-muted-foreground">You need two saved characters to connect them.</p>}
          {rel && (
            <div className="rise mt-4 space-y-3 rounded-lg border border-border p-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="From" id="r-from"><Select id="r-from" value={rel.fromId} onChange={(e) => { setRel({ ...rel, fromId: e.target.value }); setSuggested(false); }}>{data.characters.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select></Field>
                <Field label="To" id="r-to"><Select id="r-to" value={rel.toId} onChange={(e) => { setRel({ ...rel, toId: e.target.value }); setSuggested(false); }}>{data.characters.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select></Field>
              </div>
              <Field label="Type" id="r-type"><TextInput id="r-type" value={rel.type} onChange={(e) => setRel({ ...rel, type: e.target.value })} placeholder="Rival, former mentor, secret sibling..." data-testid="input-rel-type" /></Field>
              <Field label="Description" id="r-desc"><TextArea id="r-desc" value={rel.description} onChange={(e) => setRel({ ...rel, description: e.target.value })} /></Field>
              {suggested && <Notice kind="info">This is only a suggestion. Edit it freely; nothing is saved until you press Save connection.</Notice>}
              {relErr && <Notice>{relErr}</Notice>}
              <div className="flex flex-wrap gap-2">
                <button className="btn btn-primary btn-sm" onClick={saveRel} data-testid="button-save-relationship"><Check className="h-4 w-4" />Save connection</button>
                <button className="btn btn-sm btn-violet" onClick={suggest} data-testid="button-suggest"><Lightbulb className="h-4 w-4" />Suggest a connection</button>
                <button className="btn btn-sm" onClick={() => setRel(null)}><X className="h-4 w-4" />Cancel</button>
              </div>
            </div>
          )}
          <ul className="mt-4 divide-y divide-border/60">
            {u.relationships.map((r) => (
              <li key={r.id} className="py-3" data-testid={`row-rel-${r.id}`}>
                <div className="flex items-start gap-2"><p className="flex-1"><Link href={`/characters/${r.fromId}`} className="font-semibold hover:underline">{nameOf(r.fromId)}</Link> <span className="chip mx-1">{r.type}</span> <Link href={`/characters/${r.toId}`} className="font-semibold hover:underline">{nameOf(r.toId)}</Link></p>
                  <button className="btn btn-ghost btn-sm" aria-label="Edit relationship" onClick={() => { setRel(r); setSuggested(false); }}><Pencil className="h-4 w-4" /></button>
                  <button className="btn btn-ghost btn-sm" aria-label="Delete relationship" onClick={() => delFrom('relationships', r.id, 'this connection')}><Trash2 className="h-4 w-4" /></button></div>
                {r.description && <p className="mt-1 text-sm text-muted-foreground">{r.description}</p>}
              </li>
            ))}
          </ul>
          {u.relationships.length === 0 && !rel && data.characters.length >= 2 && <p className="mt-3 text-sm text-muted-foreground">No connections yet. Who secretly knows whom?</p>}
        </section>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="panel p-5" aria-labelledby="loc-h">
          <div className="flex items-center justify-between"><h2 id="loc-h" className="display text-2xl font-bold">Worlds, dimensions & places</h2>
            <button className="btn btn-sm btn-primary" onClick={() => { const t = now(); setLoc({ id: uid('loc'), createdAt: t, updatedAt: t, name: '', kind: 'World', description: '' }); }} data-testid="button-add-location"><Plus className="h-4 w-4" />Add</button></div>
          {loc && (
            <div className="rise mt-4 space-y-3 rounded-lg border border-border p-4">
              <div className="grid gap-3 sm:grid-cols-[1fr_160px]">
                <Field label="Name" id="l-name"><TextInput id="l-name" value={loc.name} onChange={(e) => setLoc({ ...loc, name: e.target.value })} data-testid="input-location-name" /></Field>
                <Field label="Kind" id="l-kind"><Select id="l-kind" value={loc.kind} onChange={(e) => setLoc({ ...loc, kind: e.target.value as Location['kind'] })}><option>World</option><option>Dimension</option><option>Location</option></Select></Field>
              </div>
              <Field label="Description" id="l-desc"><TextArea id="l-desc" value={loc.description} onChange={(e) => setLoc({ ...loc, description: e.target.value })} /></Field>
              {!loc.name.trim() && <p className="text-xs text-muted-foreground">A name is required to save.</p>}
              <div className="flex gap-2"><button className="btn btn-primary btn-sm" disabled={!loc.name.trim()} onClick={saveLoc} data-testid="button-save-location"><Save className="h-4 w-4" />Save place</button><button className="btn btn-sm" onClick={() => setLoc(null)}>Cancel</button></div>
            </div>
          )}
          {u.locations.length === 0 && !loc ? <p className="mt-3 text-sm text-muted-foreground">No places yet. Where do your characters go when the story starts?</p> : (
            <ul className="mt-4 space-y-3">{u.locations.map((l) => (
              <li key={l.id} className="rounded-lg border border-border/60 p-3"><div className="flex items-start gap-2"><div className="flex-1"><span className="chip" style={{ ['--c' as string]: '148 38% 56%' }}>{l.kind}</span><p className="mt-2 font-semibold">{l.name}</p></div>
                <button className="btn btn-ghost btn-sm" aria-label={`Edit ${l.name}`} onClick={() => setLoc(l)}><Pencil className="h-4 w-4" /></button>
                <button className="btn btn-ghost btn-sm" aria-label={`Delete ${l.name}`} onClick={() => delFrom('locations', l.id, l.name)}><Trash2 className="h-4 w-4" /></button></div>
                {l.description && <p className="mt-1 text-sm text-muted-foreground">{l.description}</p>}</li>))}</ul>
          )}
        </section>

        <section className="panel p-5" aria-labelledby="ev-h">
          <div className="flex items-center justify-between"><h2 id="ev-h" className="display text-2xl font-bold">Shared events & conflicts</h2>
            <button className="btn btn-sm btn-primary" onClick={() => { const t = now(); setEv({ id: uid('event'), createdAt: t, updatedAt: t, title: '', description: '' }); }} data-testid="button-add-event"><Plus className="h-4 w-4" />Add</button></div>
          {ev && (
            <div className="rise mt-4 space-y-3 rounded-lg border border-border p-4">
              <Field label="Title" id="e-title"><TextInput id="e-title" value={ev.title} onChange={(e) => setEv({ ...ev, title: e.target.value })} data-testid="input-event-title" /></Field>
              <Field label="What happened" id="e-desc"><TextArea id="e-desc" value={ev.description} onChange={(e) => setEv({ ...ev, description: e.target.value })} /></Field>
              <div className="flex gap-2"><button className="btn btn-primary btn-sm" disabled={!ev.title.trim()} onClick={saveEv} data-testid="button-save-event"><Save className="h-4 w-4" />Save event</button><button className="btn btn-sm" onClick={() => setEv(null)}>Cancel</button></div>
            </div>
          )}
          {u.events.length === 0 && !ev ? <p className="mt-3 text-sm text-muted-foreground">No shared history yet. The Great Umbrella Shortage, perhaps?</p> : (
            <ol className="mt-4 space-y-3 border-l border-[hsl(268_60%_60%/.4)] pl-4">{u.events.map((x) => (
              <li key={x.id}><div className="flex items-start gap-2"><p className="flex-1 font-semibold">{x.title}</p>
                <button className="btn btn-ghost btn-sm" aria-label={`Edit ${x.title}`} onClick={() => setEv(x)}><Pencil className="h-4 w-4" /></button>
                <button className="btn btn-ghost btn-sm" aria-label={`Delete ${x.title}`} onClick={() => delFrom('events', x.id, x.title)}><Trash2 className="h-4 w-4" /></button></div>
                {x.description && <p className="text-sm text-muted-foreground">{x.description}</p>}</li>))}</ol>
          )}
        </section>
      </div>
      {data.characters.length === 0 && <div className="mt-10"><EmptyState title="A universe waiting for residents" action={<NavLinkBtn href="/create" primary>Create a character</NavLinkBtn>}>Places and events can be added now. Characters make them come alive.</EmptyState></div>}
    </div>
  );
}
