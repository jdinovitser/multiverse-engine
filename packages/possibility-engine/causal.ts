/**
 * What If? causal branching.
 *
 * A causal branch is a new world derived from one parent world through a user action:
 * a decision or an exploration of one part of the world. The branch records why it
 * exists (`Possibility.cause`). Every statement in that record is either text the parent
 * already contained, the user's own choice, or generated story text that is labeled
 * as fiction. Nothing here claims a real-world cause.
 *
 * Generation runs on the shared engine: `causalBranchStrategy` is a `StrategyDefinition`
 * executed by `runStrategy`, and its consequences come from a two-stage pipeline
 * (`diverge`, then `ripple`) executed by `runPipeline`. The older `branchFromPossibility`
 * and `continueExploration` are unchanged; this module adds a domain-aware path next to them.
 */
import type { BranchCause, ExplorationSession, Possibility, PortalWorld } from './types';
import { fallbackWorld, worlds, type WorldKnowledge } from './knowledge';
import { WORLD_PROFILES, type WorldProfile } from './facility-worlds';
import { hash, pick } from './random';
import { addToSession, validateResult } from './index';
import { defineStrategy, invalid, runStrategy, valid, type StrategyContext } from './core';
import { runPipeline, type PipelineDefinition } from './pipeline';
import { ancestorsOf } from './graph';
import { sessionToGraph } from './session-graph';

type Field = 'dailyLife' | 'society' | 'technology' | 'culture' | 'economy' | 'relationships' | 'environment' | 'twist';

/** The parts of a world a user can branch from. Keys match the What If? interface. */
export const CAUSAL_CATEGORIES: readonly { key: string; label: string; field: Field }[] = [
  { key: 'dailyLife', label: 'Daily life', field: 'dailyLife' },
  { key: 'society', label: 'Society', field: 'society' },
  { key: 'politics', label: 'Politics', field: 'society' },
  { key: 'technology', label: 'Technology', field: 'technology' },
  { key: 'science', label: 'Science', field: 'technology' },
  { key: 'culture', label: 'Culture', field: 'culture' },
  { key: 'economy', label: 'Economy', field: 'economy' },
  { key: 'relationships', label: 'Relationships', field: 'relationships' },
  { key: 'environment', label: 'Environment', field: 'environment' },
  { key: 'consequences', label: 'Unexpected consequences', field: 'twist' },
];

export interface DomainLexicon {
  /** Portal profile key when the world uses one, otherwise the knowledge key, otherwise `unmapped`. */
  key: string;
  subject: string;
  places: string[];
  people: string[];
  opportunities: string[];
  tensions: string[];
  details: string[];
}

const knowledgeFor = (text: string): WorldKnowledge => worlds.find(w => w.match.test(text)) ?? fallbackWorld;
const profileFor = (p: Possibility): WorldProfile | undefined => {
  const key = p.portalWorld?.profile;
  return key ? WORLD_PROFILES.find(profile => profile.key === key) : undefined;
};

/** Domain of a world: its portal profile if it has one, else the knowledge area matching its premise. */
export function domainOf(p: Possibility): DomainLexicon {
  const knowledge = knowledgeFor(p.originalInput);
  const profile = profileFor(p);
  if (profile) {
    const lower = (s: string) => s.replace(/^(The|A|An) /, m => m.toLowerCase()).replace(/[.]$/, '');
    return {
      key: profile.key, subject: profile.names[0],
      places: profile.locations.map(([name]) => lower(name)),
      // "Miri, a sky diver" reads correctly as a subject or object only with a closing comma.
      people: profile.characters.map(([name]) => (name.includes(', ') ? `${name},` : name)),
      opportunities: knowledge.key === 'unmapped' ? [`the shared routes of ${profile.names[1]}`, `the records kept in ${profile.names[2]}`] : knowledge.opportunities,
      tensions: profile.secrets.map(([name]) => lower(name)),
      details: profile.rules.map(rule => { const clause = rule.split(';')[0]!.replace(/[.]$/, ''); return clause[0]!.toLowerCase() + clause.slice(1); }),
    };
  }
  return {
    key: knowledge.key, subject: knowledge.subject,
    places: [`the oldest district of ${knowledge.subject}`, `a crowded public square in ${knowledge.subject}`],
    people: ['a record keeper', 'a young organizer', 'a retired engineer'],
    opportunities: knowledge.opportunities, tensions: knowledge.tensions, details: knowledge.details,
  };
}

// Each template uses the world's own vocabulary, so two unrelated worlds cannot produce the same sentence.
const TEMPLATES: Record<Field, string[]> = {
  dailyLife: [
    'At {place}, households rework their days around {opportunity}.',
    '{Person} notices that {detail}, and starts a routine the neighbors copy within a month.',
  ],
  society: [
    'The dispute over {tension} reaches {place}, and residents demand a public review.',
    '{Person} calls an assembly at {place} to decide who answers for {tension}.',
  ],
  technology: [
    '{Person} builds a cheap, repairable tool for {opportunity}, and it spreads faster than any official system.',
    'A breakdown at {place} shows how much {subject} now depends on {opportunity}.',
  ],
  culture: [
    'At {place}, the fact that {detail} becomes a ritual, and newcomers ask what it first meant.',
    '{Person} starts telling the story of {subject} from the side of people worried about {tension}.',
  ],
  economy: [
    'Trade at {place} reorganizes around {opportunity}, while the cost of {tension} lands on the least visible workers.',
    '{Person} proposes sharing the gains from {opportunity} with whoever maintains {place}.',
  ],
  relationships: [
    '{Person} and a stubborn skeptic must cooperate over {tension}.',
    'Two families at {place} disagree about {opportunity} and invent their own compromise.',
  ],
  environment: [
    'A survey near {place} finds a cost of {subject} that the first agreement left out.',
    '{Person} measures how {detail} changes the land around {place}.',
  ],
  twist: [
    'Evidence at {place} suggests {tension} was a cause of the change, not a side effect.',
    '{Person} finds a use for {opportunity} that nobody in {subject} intended.',
  ],
};

const capitalize = (s: string) => (s ? s[0]!.toUpperCase() + s.slice(1) : s);
const firstSentence = (s: string) => (s.split(/(?<=[.!?])\s+|\n+/).map(x => x.trim()).find(Boolean) ?? '').slice(0, 400);
const shortTitle = (title: string) => {
  const base = title.split(' — ')[0]!.split(': ')[0]!.trim();
  return base.length > 60 ? `${base.slice(0, 59).trimEnd()}…` : base;
};

/** A domain-specific story beat. Deterministic for a given lexicon, field and random stream. */
export function domainEvent(lexicon: DomainLexicon, field: Field, rng: () => number): string {
  return fill(lexicon, pick(TEMPLATES[field], rng), rng);
}

// Longer-term consequences: what the branch becomes years later, in the same world's vocabulary.
const RIPPLES: Record<Field, string[]> = {
  dailyLife: [
    'A generation later, children in {subject} cannot picture a day without {opportunity}.',
    'Within a decade the fact that {detail} is ordinary, and people argue about who it left behind.',
  ],
  society: [
    'Years later, the settlement over {tension} becomes the model for every new rule in {subject}.',
    'The assembly at {place} outlives its first purpose and starts deciding questions nobody expected.',
  ],
  technology: [
    'In time, {subject} depends on {opportunity} so completely that a single failure becomes a public crisis.',
    'Repair skills spread from {place} until most households can maintain the new systems themselves.',
  ],
  culture: [
    'A generation on, the stories told at {place} disagree about how {subject} began.',
    'The ritual hardens into tradition, and young people at {place} start inventing their own versions.',
  ],
  economy: [
    'Over the following years, wealth in {subject} gathers around whoever controls {opportunity}.',
    'The gains from {opportunity} are eventually shared, but only after the people bearing {tension} organize.',
  ],
  relationships: [
    'Years later, the families who argued over {tension} are bound by the compromise they invented.',
    'A new kind of friendship, built around {opportunity}, becomes common across {subject}.',
  ],
  environment: [
    'Over a decade, the land near {place} changes in ways the first surveys did not predict.',
    'The hidden cost of {subject} becomes visible, and restoring {place} becomes a shared duty.',
  ],
  twist: [
    'Long afterwards, historians in {subject} treat {tension} as the real beginning of the change.',
    'The unintended use of {opportunity} ends up reshaping {subject} more than the original plan.',
  ],
};

interface ConsequenceState { field: Field; lexicon: DomainLexicon; immediate: string; longTerm: string }
const nonEmpty = (key: 'immediate' | 'longTerm') => (state: ConsequenceState) => (state[key].trim() ? null : `No ${key === 'immediate' ? 'immediate' : 'longer-term'} consequence was produced.`);

function fill(lexicon: DomainLexicon, template: string, rng: () => number): string {
  const values: Record<string, string> = {
    place: pick(lexicon.places, rng), person: pick(lexicon.people, rng), opportunity: pick(lexicon.opportunities, rng),
    tension: pick(lexicon.tensions, rng), detail: pick(lexicon.details, rng), subject: lexicon.subject,
  };
  return capitalize(template.replace(/\{(\w+)\}/g, (_, name: string) => {
    const value = values[name.toLowerCase()] ?? '';
    return name[0] === name[0]!.toUpperCase() ? capitalize(value) : value;
  }));
}

/**
 * Consequences of a branch, as a shared-engine pipeline. Each stage has its own seed,
 * so the immediate and longer-term consequences vary independently.
 */
export const CONSEQUENCE_PIPELINE: PipelineDefinition<ConsequenceState> = {
  id: 'what-if-consequences',
  stages: [
    { id: 'diverge', label: 'Immediate consequence', apply: (state, context) => ({ ...state, immediate: domainEvent(state.lexicon, state.field, context.rng) }), validate: nonEmpty('immediate') },
    { id: 'ripple', label: 'Longer-term consequence', apply: (state, context) => ({ ...state, longTerm: fill(state.lexicon, context.pick(RIPPLES[state.field]), context.rng) }), validate: nonEmpty('longTerm') },
  ],
};

const MAX_FACTS = 12;

/** What is established in a world: its premise and the rules or facts it carries. */
export function factsOf(p: Possibility): string[] {
  const cause = readCause(p.cause);
  if (cause) {
    const removed = new Set(cause.facts.overridden.map(o => o.before));
    return [...cause.facts.inherited.filter(f => !removed.has(f)), ...cause.facts.overridden.map(o => o.after), ...cause.facts.added].slice(0, MAX_FACTS);
  }
  const base = p.portalWorld?.rules?.length ? p.portalWorld.rules : [firstSentence(p.changed)];
  return [`Premise: ${p.originalInput}`, ...base.filter(f => f && !f.startsWith('Premise:'))].slice(0, MAX_FACTS);
}

export interface CausalBranchRequest {
  possibility: Possibility;
  /** One of `CAUSAL_CATEGORIES` keys. */
  category: string;
  decision?: string;
  seed?: number;
}

interface ParsedBranch { parent: Possibility; category: string; field: Field; label: string; choice: string; lexicon: DomainLexicon }

/**
 * The What If? causal branch as a shared-engine strategy. Input: a parent world, a part of
 * that world and an optional decision. Output: a new world that records its cause.
 * Registered next to other strategies with `createStrategyRegistry`.
 */
export const causalBranchStrategy = defineStrategy<ParsedBranch, Possibility>({
  id: 'what-if-causal-branch',
  parseInput(raw) {
    const request = (raw && typeof raw === 'object' ? raw : {}) as Partial<CausalBranchRequest>;
    const parent = request.possibility;
    if (!parent || typeof parent !== 'object' || typeof parent.id !== 'string' || !parent.id) return invalid('Choose a world to branch from.');
    if (parent.mode !== 'what-if') return invalid('Causal branches belong to What If? worlds.');
    const entry = CAUSAL_CATEGORIES.find(c => c.key === request.category);
    if (!entry) return invalid('Choose a part of this world to branch from.');
    if (request.decision !== undefined && typeof request.decision !== 'string') return invalid('Describe the decision in 1 to 300 characters.');
    const choice = (request.decision ?? '').replace(/\s+/g, ' ').trim();
    if (request.decision !== undefined && (!choice || choice.length > 300)) return invalid('Describe the decision in 1 to 300 characters.');
    return valid({ parent, category: entry.key, field: entry.field, label: entry.label, choice, lexicon: domainOf(parent) });
  },
  deriveSeed: ({ parent, category, field, choice, lexicon }) => hash(`${lexicon.key}/${field}:${parent.id}:${category}:${choice}`),
  generate: (input, context) => buildBranch(input, context),
  validateOutput(branch) {
    if (!validateResult(branch)) return 'The branch is missing required world details.';
    if (!branch.cause || branch.parentIds.length !== 1 || branch.parentIds[0] !== branch.cause.parentId) return 'The branch lost its link to its parent world.';
    if (!branch.cause.consequences.immediate || !branch.cause.consequences.longTerm) return 'The branch has no consequences.';
    return null;
  },
});

function buildBranch({ parent, category, field, label: entryLabel, choice, lexicon }: ParsedBranch, context: StrategyContext): Possibility {
  const { seed } = context;
  const eventKey = `${lexicon.key}/${field}`;
  const { final } = runPipeline(CONSEQUENCE_PIPELINE, { field, lexicon, immediate: '', longTerm: '' }, { seed });
  const { immediate, longTerm } = final;
  const source = String(parent[field] ?? '');
  const driver = firstSentence(source) || firstSentence(parent.description);
  const label = entryLabel.toLowerCase();
  const parentName = shortTitle(parent.title);
  const factsBefore = factsOf(parent);

  const cause: BranchCause = {
    version: 1, parentId: parent.id, domain: lexicon.key, eventKey,
    trigger: { kind: choice ? 'decision' : 'exploration', category, label: choice || `Explore ${label}` },
    changed: choice ? `Decision taken: ${choice}` : `Focus moved to ${label}`,
    because: choice
      ? `You chose “${choice}” in ${parentName}. This branch follows that choice into its ${label}.`
      : `You explored the ${label} of ${parentName}. This branch develops what that world already records there.`,
    driver,
    outcome: immediate,
    consequences: { immediate, longTerm },
    raises: [
      `Who gains from ${choice ? `“${choice}”` : `this turn in ${label}`}, and who pays for it?`,
      `What would make ${parentName} reverse course?`,
      'What does the next generation inherit from this branch?',
    ],
    facts: { inherited: factsBefore, added: [choice ? `Decision: ${choice}` : `Explored: ${entryLabel}`], overridden: [] },
  };

  const id = `cb-${hash(`${eventKey}:${parent.id}:${seed}:${category}:${choice}`).toString(36)}`;
  const title = `${parentName}: ${choice ? capitalize(choice.length > 80 ? `${choice.slice(0, 79).trimEnd()}…` : choice) : context.pick(['The Turning Point', 'A Different Agreement', 'The Unplanned Discovery', 'The First Experiment'])}`.slice(0, 200);
  const description = `${driver}\n\n${immediate}\n\n${longTerm}`;
  const next: Possibility = {
    ...parent, id, seed, title, subtitle: `A branch of ${parent.title}`, description,
    changed: choice ? `${parent.changed}\n\nNew decision: ${choice}.` : parent.changed,
    [field]: `${source}\n\n${immediate}`,
    parentIds: [parent.id], operation: choice ? `Decision: ${choice}` : `Explore ${category}`,
    features: [immediate, longTerm, ...parent.features.slice(0, 2)],
    twist: context.pick(['The first beneficiaries are not the people who proposed the plan.', 'A modest local compromise becomes a model for another region.', 'The evidence forces both sides to revise an assumption.']),
    questions: cause.raises,
    decisions: [`Expand it across ${lexicon.subject}`, `Keep it small at ${context.pick(lexicon.places)}`, `Ask ${context.pick(lexicon.people).replace(/,$/, '')} to test an alternative`],
    score: { ...parent.score, surprise: Math.min(100, parent.score.surprise + 3) },
    cause,
  };
  delete next.experiment;
  if (parent.portalWorld) {
    // Keep the parent's rules (continuity) but give the branch its own name, story and discoveries.
    const world: PortalWorld = { ...parent.portalWorld, name: title, description: `${immediate} ${parent.portalWorld.rules[0] ?? ''}`.trim(), life: longTerm, story: description, discoveries: [] };
    delete world.lineage;
    next.portalWorld = world;
  }
  return next;
}

/** Create a branch that records its cause. The parent is not changed. Errors are `StrategyError`. */
export function branchWithCause(request: CausalBranchRequest): Possibility {
  return runStrategy(causalBranchStrategy, request, request.seed === undefined ? {} : { seed: request.seed }).output;
}

export interface CausalContinuation {
  session: ExplorationSession;
  branchId: string;
  /** True when the same branch already existed. It is selected instead of duplicated. */
  existing: boolean;
}

/** Add a causal branch to a session, or return to it if the same choice was already made. */
export function continueCausally(session: ExplorationSession, parentId: string, category: string, decision?: string, seed?: number): CausalContinuation {
  const parent = session.possibilities.find(p => p.id === parentId);
  if (!parent) throw new Error('That world is no longer in this exploration.');
  const branch = branchWithCause({ possibility: parent, category, decision, seed });
  const clash = session.possibilities.find(p => p.id === branch.id);
  if (clash) {
    const recorded = readCause(clash.cause);
    if (!recorded || recorded.parentId !== parentId || recorded.trigger.label !== branch.cause!.trigger.label) {
      throw new Error('Another world in this exploration already uses this branch identifier. Nothing was changed.');
    }
    const now = new Date().toISOString();
    return {
      session: { ...session, selectedId: branch.id, updatedAt: now, history: [...session.history, { id: `h-${hash(`${branch.id}:${now}`).toString(36)}`, possibilityId: branch.id, action: 'Returned to branch', timestamp: now }] },
      branchId: branch.id, existing: true,
    };
  }
  return { session: addToSession(session, branch, branch.operation), branchId: branch.id, existing: false };
}

/** Check a stored cause before showing it. Never throws. */
export function readCause(value: unknown): BranchCause | null {
  if (!value || typeof value !== 'object') return null;
  const c = value as Partial<BranchCause>;
  const text = (v: unknown) => typeof v === 'string';
  const list = (v: unknown) => Array.isArray(v) && v.every(text);
  if (c.version !== 1 || !text(c.parentId) || !text(c.domain) || !text(c.eventKey) || !text(c.changed) || !text(c.because) || !text(c.driver) || !text(c.outcome) || !list(c.raises)) return null;
  if (!c.trigger || !['decision', 'exploration'].includes(c.trigger.kind) || !text(c.trigger.category) || !text(c.trigger.label)) return null;
  if (!c.consequences || !text(c.consequences.immediate) || !text(c.consequences.longTerm)) return null;
  const f = c.facts;
  if (!f || !list(f.inherited) || !list(f.added) || !Array.isArray(f.overridden) || !f.overridden.every(o => o && text(o.before) && text(o.after))) return null;
  return c as BranchCause;
}

export type ExplanationStatus = 'origin' | 'recorded' | 'reconstructed' | 'incomplete';

export interface ParentRef { id: string; title: string; present: boolean }

/** What the interface shows about how a world came to be. Fields are empty when unknown. */
export interface CausalExplanation {
  status: ExplanationStatus;
  id: string;
  title: string;
  premise: string;
  parents: ParentRef[];
  trigger: string;
  changed: string;
  because: string;
  /** Exact text from the parent that this branch builds on. Empty when not recorded. */
  driver: string;
  /** Generated immediate consequence, labeled as fiction by the interface. */
  outcome: string;
  /** Generated longer-term consequence. Empty when this world did not record one. */
  longTerm: string;
  raises: string[];
  facts: string[];
  overridden: { before: string; after: string }[];
  /** Honest note about how complete this explanation is. */
  note: string;
}

/**
 * Explain a world from what the session actually records. Older branches without a
 * recorded cause are reconstructed only from their saved operation and lineage, and
 * say so. Missing parents are reported instead of guessed.
 */
export function explainPossibility(session: Pick<ExplorationSession, 'possibilities'>, id: string): CausalExplanation | null {
  const p = session.possibilities.find(x => x.id === id);
  if (!p) return null;
  const byId = new Map(session.possibilities.map(x => [x.id, x]));
  const parents: ParentRef[] = [...new Set(p.parentIds ?? [])].map(pid => ({ id: pid, title: byId.get(pid)?.title ?? 'A world no longer in this exploration', present: byId.has(pid) }));
  const base = { id: p.id, title: p.title, premise: p.originalInput, parents, raises: p.questions ?? [], facts: factsOf(p), overridden: [] as { before: string; after: string }[], longTerm: '' };

  if (!parents.length) {
    return { ...base, status: 'origin', trigger: 'Opened from your question', changed: firstSentence(p.changed), because: `This is one of the first worlds opened from “${p.originalInput}”.`, driver: '', outcome: firstSentence(p.description), note: 'An original world. Everything else in this map descends from worlds like this one.' };
  }
  const missing = parents.some(parent => !parent.present);
  const cause = readCause(p.cause);
  if (cause && cause.parentId === parents[0]!.id) {
    return {
      ...base, status: missing ? 'incomplete' : 'recorded', trigger: cause.trigger.label, changed: cause.changed, because: cause.because,
      driver: cause.driver, outcome: cause.consequences.immediate, longTerm: cause.consequences.longTerm, raises: cause.raises, overridden: cause.facts.overridden,
      note: missing ? 'The world this branched from is no longer in this exploration. The recorded explanation is shown as saved.' : 'Recorded when this branch was created.',
    };
  }
  const operation = p.operation || 'Derived';
  const parent = byId.get(parents[0]!.id);
  const lineage = p.portalWorld?.lineage;
  if (lineage && lineage.parentId === parents[0]!.id) {
    return {
      ...base, status: missing ? 'incomplete' : 'reconstructed', trigger: operation, changed: `One rule changed: “${lineage.after}”`,
      because: `This world keeps its parent's physical premise but replaces one community rule.`, driver: lineage.before, outcome: firstSentence(p.dailyLife),
      overridden: [{ before: lineage.before, after: lineage.after }],
      note: missing ? 'The original world is no longer in this exploration.' : 'Read from the saved rule change.',
    };
  }
  const parentChanged = new Set((parent?.changed ?? '').split('\n').map(line => line.trim()).filter(Boolean));
  const added = p.changed.split('\n').map(line => line.trim()).filter(line => line && !parentChanged.has(line));
  return {
    ...base, status: missing ? 'incomplete' : 'reconstructed', trigger: operation,
    changed: added.join(' ') || (parents.length > 1 ? `Combined ${parents.length} worlds` : operation),
    because: parents.length > 1 ? `This world combines ${parents.map(x => `“${x.title}”`).join(' and ')}.` : '',
    driver: '', outcome: firstSentence(p.description),
    note: missing
      ? 'Part of this world\'s history is no longer in this exploration, so its cause cannot be shown.'
      : p.cause !== undefined
        ? 'A saved explanation could not be read, so only the recorded operation is shown.'
        : 'This branch was created before causes were recorded. Only its saved operation and changes are shown.',
  };
}

export interface ComparedWorld {
  id: string;
  title: string;
  status: ExplanationStatus;
  /** How this world diverged from its parent, or how it was opened. */
  divergence: string;
  immediate: string;
  /** Empty when the world did not record a longer-term consequence. */
  longTerm: string;
  developments: string[];
  /** Facts true in this world but not in every compared world. */
  onlyHere: string[];
  generations: number;
}

export interface WorldComparison {
  worlds: ComparedWorld[];
  /** Nearest world every compared world descends from (or is). Null when they share none. */
  sharedOrigin: { id: string; title: string } | null;
  /** Facts true in every compared world. */
  sharedFacts: string[];
}

/** Compare two to four worlds from the same exploration using only their saved data. */
export function compareWorlds(session: Pick<ExplorationSession, 'possibilities' | 'favorites'>, ids: readonly string[]): WorldComparison {
  const unique = [...new Set(ids)];
  if (unique.length < 2 || unique.length > 4) throw new Error('Choose two to four different worlds to compare.');
  const byId = new Map(session.possibilities.map(p => [p.id, p]));
  for (const id of unique) if (!byId.has(id)) throw new Error('One of the worlds to compare is no longer in this exploration.');
  const { graph } = sessionToGraph(session);
  const lines = unique.map(id => [id, ...ancestorsOf(graph, id)]);
  const common = lines.slice(1).reduce((acc, line) => acc.filter(id => line.includes(id)), lines[0]!);
  const origin = common[0];
  const factLists = unique.map(id => factsOf(byId.get(id)!));
  const sharedFacts = factLists[0]!.filter(fact => factLists.every(list => list.includes(fact)));
  const worlds = unique.map((id, i): ComparedWorld => {
    const p = byId.get(id)!;
    const e = explainPossibility(session, id)!;
    return {
      id, title: p.title, status: e.status,
      divergence: e.status === 'origin' ? 'Original world' : e.trigger,
      immediate: e.outcome, longTerm: e.longTerm,
      developments: p.features.slice(0, 3),
      onlyHere: factLists[i]!.filter(fact => !sharedFacts.includes(fact)),
      generations: lines[i]!.length - 1,
    };
  });
  return { worlds, sharedOrigin: origin ? { id: origin, title: byId.get(origin)!.title } : null, sharedFacts };
}
