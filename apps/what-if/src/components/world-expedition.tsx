import { useState } from 'react';
import { Compass, DoorOpen, Eye, KeyRound, MapPin, RotateCcw, Sparkles, UserRound, Wand2 } from 'lucide-react';
import type { PortalWorld, DiscoveryKind } from '@workspace/creative-platform-react/lib/facility';
import { WorldEnvironment } from './world-environment';
import '@workspace/creative-platform-react/styles/facility.css';

const KIND_META: Record<DiscoveryKind, { label: string; icon: typeof MapPin }> = {
  location: { label: 'Location', icon: MapPin },
  character: { label: 'Character', icon: UserRound },
  secret: { label: 'Secret', icon: KeyRound },
};

export function WorldExpedition({ world, activeDiscoveryId, onDiscover, onSelectDiscovery, onChangeRule, onReturn, onNewWhatIf, busy, parentTitle, onOpenParent }: {
  world: PortalWorld; activeDiscoveryId?: string; busy?: boolean;
  onDiscover: (kind: DiscoveryKind) => void; onSelectDiscovery: (id: string) => void; onChangeRule: (changeId: string) => void;
  onReturn: () => void; onNewWhatIf: () => void; parentTitle?: string; onOpenParent?: () => void;
}) {
  const [ruleOpen, setRuleOpen] = useState(false);
  const discoveries = world.discoveries;
  const active = discoveries.find((d) => d.id === activeDiscoveryId) ?? discoveries[discoveries.length - 1];
  const legacy = /legacy|unmapped/i.test(world.profile);
  const atCap = discoveries.length >= 60;

  return (
    <article className="f-reveal mt-10" data-testid="section-world-expedition" aria-labelledby="world-name">
      <div className="f-panel relative overflow-hidden p-6 md:p-10">
        <WorldEnvironment profile={world.profile} name={world.name} />
        <div aria-hidden className="absolute -right-32 -top-32 h-96 w-96 rounded-full blur-3xl opacity-30" style={{ background: 'radial-gradient(circle, hsl(var(--f-cyan)), hsl(var(--f-purple)) 60%, transparent)' }} />
        <div className="relative">
          <p className="f-tag f-hot">You stepped into</p>
          <h2 id="world-name" tabIndex={-1} className="f-title mt-3 text-4xl md:text-6xl" data-testid="text-world-name">{world.name}</h2>
          <p className="mt-3 text-lg italic font-display f-muted" data-testid="text-world-premise">{world.premise}</p>
          {world.lineage && (
            <div className="mt-4 f-note" data-testid="text-world-lineage">
              One rule changed. Before: <span className="line-through">{world.lineage.before}</span> → Now: <span className="text-[hsl(var(--f-cyan))]">{world.lineage.after}</span>
              {parentTitle && onOpenParent && <> · <button type="button" className="underline" onClick={onOpenParent} data-testid="button-open-parent-world">Visit the original world ({parentTitle})</button></>}
            </div>
          )}
          {legacy && <p className="mt-4 f-note" data-testid="text-world-legacy">{world.profile === 'legacy' ? 'This saved world keeps its original details.' : 'This question is outside the detailed world library.'} Exploration uses a small set of local templates, not open-ended AI or scientific predictions.</p>}
          <p className="mt-6 text-lg md:text-xl leading-relaxed max-w-3xl" data-testid="text-world-description">{world.description}</p>

          <div className="mt-10 grid lg:grid-cols-[1.1fr_1fr] gap-10">
            <section aria-labelledby="rules-h">
              <h3 id="rules-h" className="f-tag f-purple">The rules here</h3>
              <ol className="mt-4 space-y-3" style={{ counterReset: 'rule' }}>
                {world.rules.map((r, i) => <li key={i} className="world-rule leading-relaxed" data-testid={`text-world-rule-${i}`}>{r}</li>)}
              </ol>
            </section>
            <div className="space-y-6">
              <section><h3 className="f-tag f-hot">Everyday life</h3><p className="mt-2 leading-relaxed" data-testid="text-world-life">{world.life}</p></section>
              <section className="border-l-2 pl-4" style={{ borderColor: 'hsl(var(--f-purple))' }}><h3 className="f-tag f-purple">Something unexpected</h3><p className="mt-2 font-display italic text-lg leading-snug" data-testid="text-world-surprise">{world.surprise}</p></section>
            </div>
          </div>
          <section className="mt-8"><h3 className="f-tag f-hot">A story from here</h3><p className="mt-2 text-lg leading-relaxed max-w-3xl font-display" data-testid="text-world-story">{world.story}</p></section>
        </div>
      </div>

      <section className="mt-6 f-panel p-6 md:p-8" aria-labelledby="explore-h">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h3 id="explore-h" className="text-2xl md:text-3xl font-display">Explore this world</h3>
          <span className="text-xs f-muted" data-testid="text-discovery-count">{discoveries.length} discover{discoveries.length === 1 ? 'y' : 'ies'} recorded · the rules above stay in force</span>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" className="f-btn f-btn--hot" disabled={busy || atCap} onClick={() => onDiscover('location')} data-testid="button-explore-location"><Compass size={16} /> {discoveries.some((d) => d.kind === 'location') ? 'Visit another location' : 'Explore this world'}</button>
          <button type="button" className="f-btn" disabled={busy || atCap} onClick={() => onDiscover('character')} data-testid="button-meet-character"><UserRound size={16} /> Meet a character</button>
          <button type="button" className="f-btn" disabled={busy || atCap} onClick={() => onDiscover('secret')} data-testid="button-reveal-secret"><Eye size={16} /> Reveal a secret</button>
          <button type="button" className="f-btn" aria-expanded={ruleOpen} disabled={busy || world.ruleChanges.length === 0} onClick={() => setRuleOpen((o) => !o)} data-testid="button-change-rule"><Wand2 size={16} /> Change one rule</button>
        </div>
        {atCap && <p className="mt-3 f-note" role="status">This world holds its maximum of 60 discoveries. Earlier ones stay saved below.</p>}

        {ruleOpen && (
          <div className="mt-5 f-reveal" data-testid="panel-rule-options">
            <p className="text-sm f-muted">Change one community rule below; the world's physical premise stays the same. A separate branch opens, preserving this world and its discoveries.</p>
            <ul className="mt-3 grid sm:grid-cols-2 gap-2">
              {world.ruleChanges.map((c) => (
                <li key={c.id}>
                  <button type="button" disabled={busy} onClick={() => { setRuleOpen(false); onChangeRule(c.id); }} className="w-full text-left rounded-xl border-2 p-4 hover:border-[hsl(var(--f-cyan))] transition-colors" style={{ borderColor: 'hsl(var(--f-steel))' }} data-testid={`button-rule-option-${c.id}`}>
                    <span className="block font-semibold">{c.label}</span>
                    <span className="block mt-1 text-sm f-muted">Rule {c.index + 1} becomes: {c.rule}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        {active ? (
          <div key={active.id} className="mt-6 grid lg:grid-cols-[1.4fr_1fr] gap-6">
            <div className="f-reveal rounded-2xl p-5 md:p-6" style={{ background: 'hsl(var(--f-purple) / .1)', border: '1px solid hsl(var(--f-purple) / .5)' }} data-testid="panel-active-discovery">
              <p className="f-tag f-purple">{KIND_META[active.kind].label}</p>
              <p className="mt-2 text-2xl font-display" data-testid="text-discovery-title">{active.title}</p>
              <p className="mt-3 leading-relaxed" data-testid="text-discovery-body">{active.body}</p>
              {active.ruleSnapshot.length > 0 && (
                <details className="mt-4 text-sm f-muted"><summary className="cursor-pointer">Rules in force when this was found</summary>
                  <ul className="mt-2 list-disc pl-5 space-y-1">{active.ruleSnapshot.map((r, i) => <li key={i}>{r}</li>)}</ul>
                </details>
              )}
            </div>
            <div>
              <p className="f-tag f-muted">Your discoveries</p>
              <ul className="mt-3 space-y-1.5 max-h-80 overflow-y-auto pr-1">
                {[...discoveries].reverse().map((d) => {
                  const Icon = KIND_META[d.kind].icon;
                  const on = d.id === active.id;
                  return (
                    <li key={d.id}>
                      <button type="button" aria-current={on} onClick={() => onSelectDiscovery(d.id)} className={`w-full text-left flex gap-2 items-start rounded-lg px-3 py-2 text-sm ${on ? 'bg-[hsl(var(--f-cyan)/.14)]' : 'hover:bg-[hsl(var(--f-steel)/.5)]'}`} data-testid={`button-discovery-${d.id}`}>
                        <Icon size={14} className="mt-0.5 shrink-0 text-[hsl(var(--f-cyan))]" /><span>{d.title}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        ) : (
          <div className="mt-6 rounded-2xl border border-dashed p-6 text-center" style={{ borderColor: 'hsl(var(--f-steel))' }}>
            <Sparkles className="mx-auto text-[hsl(var(--f-cyan))]" size={20} />
            <p className="mt-2 font-display text-xl">Nothing found yet.</p>
            <p className="text-sm f-muted">Each discovery follows this world's rules and is saved with it.</p>
          </div>
        )}
      </section>

      <div className="mt-6 flex flex-wrap gap-2">
        <button type="button" className="f-btn" onClick={onReturn} data-testid="button-return-portal"><DoorOpen size={16} /> Return to the portal</button>
        <button type="button" className="f-btn" onClick={onNewWhatIf} data-testid="button-new-what-if-world"><RotateCcw size={16} /> New What If</button>
      </div>
    </article>
  );
}
