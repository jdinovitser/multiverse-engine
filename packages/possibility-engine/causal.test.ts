import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, it } from 'node:test';
import { addToSession, branchFromPossibility, combinePossibilities, continueExploration, createSession } from './index';
import { changePortalRule, createPortalSession } from './facility';
import { ancestorsOf, childrenOf, depthOf, descendantsOf, lineageOf, parentsOf, rootsOf, validateGraph } from './graph';
import { sessionToGraph } from './session-graph';
import {
  CAUSAL_CATEGORIES, CONSEQUENCE_PIPELINE, branchWithCause, causalBranchStrategy, compareWorlds, continueCausally, domainOf, explainPossibility, factsOf, readCause,
} from './causal';
import { createStrategyRegistry, runStrategy, StrategyError } from './core';
import { replayTrace, runPipeline } from './pipeline';
import { builtInStrategies } from './index';
import type { ExplorationSession, Possibility } from './types';

const ELECTRICITY = 'What if humanity had discovered electricity 500 years earlier?';
const portal = (text: string, seed = 42) => createPortalSession({ text, mode: 'what-if', seed });
const branch = (s: ExplorationSession, parentId: string, category: string, decision?: string, seed?: number) => continueCausally(s, parentId, category, decision, seed);
const find = (s: ExplorationSession, id: string) => s.possibilities.find(p => p.id === id)!;

describe('domain-aware causal branches', () => {
  it('identifies each world by its own domain, preferring its portal profile', () => {
    assert.equal(domainOf(portal('What if the ocean floated above the clouds?').possibilities[0]!).key, 'sky-ocean');
    assert.equal(domainOf(portal('What if dinosaurs never went extinct?').possibilities[0]!).key, 'dinosaurs');
    assert.equal(domainOf(portal(ELECTRICITY).possibilities[0]!).key, 'technology');
    assert.equal(domainOf(portal('What if humans never needed sleep?').possibilities[0]!).key, 'sleep');
    assert.equal(domainOf(portal('What if spoons were sentient?').possibilities[0]!).key, 'unmapped');
  });

  it('keys events by domain and category, so unrelated worlds never share an event sentence', () => {
    const sleep = portal('What if humans never needed sleep?').possibilities[0]!;
    const sky = portal('What if the ocean floated above the clouds?').possibilities[0]!;
    for (const { key } of CAUSAL_CATEGORIES) {
      const outcomes = (p: Possibility) => new Set([1, 2, 3, 4, 5, 6].map(seed => branchWithCause({ possibility: p, category: key, seed }).cause!.outcome));
      const a = outcomes(sleep), b = outcomes(sky);
      assert.deepEqual([...a].filter(x => b.has(x)), [], `shared ${key} event`);
      const one = branchWithCause({ possibility: sleep, category: key, seed: 1 }).cause!;
      assert.equal(one.eventKey, `sleep/${CAUSAL_CATEGORIES.find(c => c.key === key)!.field}`);
    }
  });

  it('gives different ids to the same choice in different worlds and never reuses legacy ids', () => {
    const sleep = portal('What if humans never needed sleep?').possibilities[0]!;
    const sky = portal('What if the ocean floated above the clouds?').possibilities[0]!;
    const twinOfSleep = { ...sky, id: sleep.id };
    const a = branchWithCause({ possibility: sleep, category: 'society', decision: 'Share it', seed: 9 });
    const b = branchWithCause({ possibility: twinOfSleep, category: 'society', decision: 'Share it', seed: 9 });
    assert.notEqual(a.id, b.id, 'same parent id and choice in another domain must not collide');
    const legacy = branchFromPossibility({ possibility: sleep, category: 'society', decision: 'Share it', seed: 9 });
    assert.notEqual(a.id, legacy.id);
    assert.match(a.id, /^cb-/);
  });

  it('is deterministic for equal parent, choice and seed', () => {
    const p = portal(ELECTRICITY).possibilities[1]!;
    assert.deepEqual(branchWithCause({ possibility: p, category: 'economy', decision: 'Tax the first factories' }), branchWithCause({ possibility: p, category: 'economy', decision: 'Tax the first factories' }));
    const outcomes = new Set([1, 2, 3, 4, 5, 6, 7, 8].map(seed => branchWithCause({ possibility: p, category: 'economy', seed }).cause!.outcome));
    assert.ok(outcomes.size > 1, 'different seeds should vary the story beat');
  });

  it('rejects bad requests with clear messages', () => {
    const p = portal(ELECTRICITY).possibilities[0]!;
    assert.throws(() => branchWithCause({ possibility: p, category: 'nonsense' }), /part of this world/);
    assert.throws(() => branchWithCause({ possibility: p, category: 'society', decision: '   ' }), /1 to 300 characters/);
    assert.throws(() => branchWithCause({ possibility: p, category: 'society', decision: 'x'.repeat(301) }), /1 to 300 characters/);
    assert.throws(() => branchWithCause({ possibility: p, category: 'society', seed: Number.NaN }), /finite/);
    assert.throws(() => branchWithCause({ possibility: { ...p, mode: 'make-it-weird' }, category: 'society' }), /What If/);
    assert.throws(() => continueCausally(portal(ELECTRICITY), 'missing', 'society'), /no longer in this exploration/);
  });
});

describe('causal lineage', () => {
  it('builds several generations with intact parent links and leaves every parent unchanged', () => {
    let s = portal(ELECTRICITY);
    const root = s.possibilities[0]!;
    const before = JSON.stringify(root);
    let r = branch(s, root.id, 'society', root.decisions[0]); s = r.session; const first = r.branchId;
    r = branch(s, first, 'technology'); s = r.session; const second = r.branchId;
    r = branch(s, second, 'culture', 'Teach it in every school'); s = r.session; const third = r.branchId;
    r = branch(s, root.id, 'environment'); s = r.session; const sibling = r.branchId;

    assert.equal(JSON.stringify(find(s, root.id)), before, 'the original world must not change');
    assert.equal(s.possibilities.length, 7);
    assert.equal(s.selectedId, sibling);
    const { graph, unresolved } = sessionToGraph(s);
    assert.deepEqual(unresolved, []);
    assert.deepEqual(validateGraph(graph), []);
    assert.deepEqual(lineageOf(graph, third), [root.id, first, second, third]);
    assert.equal(depthOf(graph, third), 3);
    assert.deepEqual(parentsOf(graph, second), [first]);
    assert.deepEqual(childrenOf(graph, root.id).sort(), [first, sibling].sort());
    assert.deepEqual(descendantsOf(graph, first), [second, third]);
    assert.deepEqual(ancestorsOf(graph, third), [second, first, root.id]);
    assert.deepEqual(rootsOf(graph).sort(), s.possibilities.filter(p => !p.parentIds.length).map(p => p.id).sort());
    assert.equal(graph.edges.find(e => e.to === first)!.kind, 'causes');
    assert.equal(graph.edges.find(e => e.to === first)!.label, root.decisions[0]);
  });

  it('carries established facts forward and adds each choice', () => {
    let s = portal('What if the ocean floated above the clouds?');
    const root = s.possibilities[0]!;
    let r = branch(s, root.id, 'society', 'Open the rain corridors to everyone'); s = r.session;
    const child = find(s, r.branchId);
    r = branch(s, child.id, 'economy'); s = r.session;
    const grandchild = find(s, r.branchId);
    for (const rule of root.portalWorld!.rules) assert.ok(factsOf(grandchild).includes(rule), `lost: ${rule}`);
    assert.ok(factsOf(grandchild).includes('Decision: Open the rain corridors to everyone'));
    assert.ok(factsOf(grandchild).includes('Explored: Economy'));
    assert.deepEqual(grandchild.portalWorld!.rules, root.portalWorld!.rules, 'rules stay continuous across branches');
    assert.equal(grandchild.portalWorld!.premise, root.originalInput);
    assert.equal(grandchild.portalWorld!.lineage, undefined);
    assert.deepEqual(grandchild.portalWorld!.discoveries, []);
  });

  it('returns to an existing branch instead of duplicating it', () => {
    let s = portal(ELECTRICITY);
    const root = s.possibilities[0]!;
    const first = branch(s, root.id, 'society', 'Share it');
    s = first.session;
    const again = branch(s, root.id, 'society', 'Share it');
    assert.equal(again.existing, true);
    assert.equal(again.branchId, first.branchId);
    assert.equal(again.session.possibilities.length, s.possibilities.length);
    assert.equal(again.session.selectedId, first.branchId);
    assert.equal(again.session.history.at(-1)!.action, 'Returned to branch');
    assert.equal(JSON.stringify(again.session.possibilities), JSON.stringify(s.possibilities));
  });
});

describe('causal explanations', () => {
  it('explains a recorded branch only from its parent, the choice and labeled story text', () => {
    let s = portal(ELECTRICITY);
    const root = s.possibilities[0]!;
    const r = branch(s, root.id, 'society', 'Let local communities choose'); s = r.session;
    const e = explainPossibility(s, r.branchId)!;
    assert.equal(e.status, 'recorded');
    assert.deepEqual(e.parents, [{ id: root.id, title: root.title, present: true }]);
    assert.equal(e.trigger, 'Let local communities choose');
    assert.equal(e.changed, 'Decision taken: Let local communities choose');
    assert.ok(root.society.includes(e.driver), 'the driver must be text the parent already contained');
    assert.match(e.because, /^You chose “Let local communities choose” in /);
    // No fabricated causes: every quoted phrase in the explanation is the user's choice.
    for (const quoted of `${e.because} ${e.changed}`.match(/“([^”]+)”/g) ?? []) assert.equal(quoted, '“Let local communities choose”');
    assert.doesNotMatch(`${e.because} ${e.changed} ${e.driver}`, /\b(will|proves|caused by|scientists|history shows)\b/i);
  });

  it('describes original worlds without inventing a parent', () => {
    const s = portal(ELECTRICITY);
    const e = explainPossibility(s, s.possibilities[0]!.id)!;
    assert.equal(e.status, 'origin');
    assert.deepEqual(e.parents, []);
    assert.equal(e.driver, '');
    assert.match(e.because, /first worlds opened from “What if humanity/);
  });

  it('reconstructs older branches from saved data and says so', () => {
    let s = createSession({ text: ELECTRICITY, mode: 'what-if', seed: 42 });
    s = continueExploration(s, s.possibilities[0]!.id, 'Society', 'Share resources');
    const legacy = s.possibilities.at(-1)!;
    const e = explainPossibility(s, legacy.id)!;
    assert.equal(e.status, 'reconstructed');
    assert.equal(e.trigger, 'Decision: Share resources');
    assert.equal(e.changed, 'New decision: Share resources.');
    assert.equal(e.driver, '');
    assert.match(e.note, /before causes were recorded/);
  });

  it('reads a portal rule change as an override', () => {
    let s = portal('What if the ocean floated above the clouds?');
    const root = s.possibilities[0]!;
    const changed = changePortalRule(root, root.portalWorld!.ruleChanges[0]!.id, 3);
    s = addToSession(s, changed, 'changed one rule');
    const e = explainPossibility(s, changed.id)!;
    assert.equal(e.status, 'reconstructed');
    assert.deepEqual(e.overridden, [{ before: changed.portalWorld!.lineage!.before, after: changed.portalWorld!.lineage!.after }]);
    assert.equal(e.driver, changed.portalWorld!.lineage!.before);
  });

  it('explains combinations by naming both parents', () => {
    let s = createSession({ text: ELECTRICITY, mode: 'what-if', seed: 42 });
    const [a, b] = s.possibilities;
    const c = combinePossibilities({ first: a!, second: b!, seed: 4 });
    s = addToSession(s, c, 'Combine two');
    const e = explainPossibility(s, c.id)!;
    assert.equal(e.parents.length, 2);
    assert.match(e.because, new RegExp(`combines “${a!.title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}” and`));
  });

  it('handles missing parents, unreadable causes and unknown ids without throwing', () => {
    let s = portal(ELECTRICITY);
    const r = branch(s, s.possibilities[0]!.id, 'technology'); s = r.session;
    const orphaned = { ...s, possibilities: s.possibilities.filter(p => p.id !== s.possibilities[0]!.id) };
    const missing = explainPossibility(orphaned, r.branchId)!;
    assert.equal(missing.status, 'incomplete');
    assert.equal(missing.parents[0]!.present, false);
    assert.match(missing.note, /no longer in this exploration/);

    const damaged = { ...s, possibilities: s.possibilities.map(p => (p.id === r.branchId ? { ...p, cause: { version: 1, because: 7 } as never } : p)) };
    const unreadable = explainPossibility(damaged, r.branchId)!;
    assert.equal(unreadable.status, 'reconstructed');
    assert.match(unreadable.note, /could not be read/);
    assert.equal(unreadable.driver, '');

    assert.equal(explainPossibility(s, 'nope'), null);
    assert.equal(readCause(null), null);
    assert.equal(readCause({ ...find(s, r.branchId).cause, facts: { inherited: 'x' } }), null);
    assert.deepEqual(readCause(find(s, r.branchId).cause), find(s, r.branchId).cause);
  });

  it('survives a JSON save and reload with lineage and explanations intact', () => {
    let s = portal(ELECTRICITY);
    let r = branch(s, s.possibilities[0]!.id, 'society', 'Share it'); s = r.session;
    r = branch(s, r.branchId, 'economy'); s = r.session;
    const reloaded = JSON.parse(JSON.stringify(s)) as ExplorationSession;
    assert.deepEqual(sessionToGraph(reloaded), sessionToGraph(s));
    assert.deepEqual(explainPossibility(reloaded, r.branchId), explainPossibility(s, r.branchId));
    assert.equal(explainPossibility(reloaded, r.branchId)!.status, 'recorded');
  });
});

describe('causal module boundary', () => {
  it('imports only engine files and uses no unseeded randomness, clock or storage', () => {
    const root = [process.cwd(), resolve(process.cwd(), '../packages/possibility-engine')].find(dir => existsSync(resolve(dir, 'causal.ts')))!;
    const source = readFileSync(resolve(root, 'causal.ts'), 'utf8');
    const imports = [...source.matchAll(/^import[^;]*?from\s+'([^']+)'/gm)].map(m => m[1]).sort();
    assert.deepEqual(imports, ['./core', './facility-worlds', './graph', './index', './knowledge', './pipeline', './random', './session-graph', './types']);
    const generation = source.slice(0, source.indexOf('export function continueCausally'));
    assert.doesNotMatch(generation, /Math\.random|Date\.now|new Date\(|localStorage|sessionStorage|fetch\(/);
  });
});

describe('causal branches on the shared engine', () => {
  const root = () => portal('What if the ocean floated above the clouds?').possibilities[0]!;

  it('runs through runStrategy and registers beside the built-in strategies', () => {
    const registry = createStrategyRegistry([builtInStrategies['what-if'], builtInStrategies['make-it-weird'], causalBranchStrategy]);
    assert.deepEqual(registry.list(), ['what-if', 'make-it-weird', 'what-if-causal-branch']);
    const request = { possibility: root(), category: 'society', decision: 'Share the rain' };
    const viaRegistry = registry.run<Possibility>('what-if-causal-branch', request);
    assert.deepEqual(viaRegistry.output, branchWithCause(request));
    assert.equal(viaRegistry.strategyId, 'what-if-causal-branch');
    assert.equal(viaRegistry.seed, viaRegistry.output.seed);
  });

  it('reports invalid requests as StrategyError with the invalid-input code', () => {
    assert.throws(() => branchWithCause({ possibility: root(), category: 'nope' }), (e: unknown) => e instanceof StrategyError && e.code === 'invalid-input');
    assert.throws(() => runStrategy(causalBranchStrategy, null), (e: unknown) => e instanceof StrategyError && /Choose a world/.test(e.message));
    assert.throws(() => branchWithCause({ possibility: root(), category: 'society', decision: 5 as never }), /1 to 300/);
  });

  it('produces immediate and longer-term consequences from a reproducible two-stage pipeline', () => {
    const b = branchWithCause({ possibility: root(), category: 'economy', seed: 77 });
    const { immediate, longTerm } = b.cause!.consequences;
    assert.ok(immediate && longTerm && immediate !== longTerm);
    assert.equal(b.cause!.outcome, immediate);
    assert.ok(b.description.includes(immediate) && b.description.includes(longTerm));
    assert.deepEqual(b.features.slice(0, 2), [immediate, longTerm]);
    const trace = runPipeline(CONSEQUENCE_PIPELINE, { field: 'economy', lexicon: domainOf(root()), immediate: '', longTerm: '' }, { seed: 77 });
    assert.deepEqual(trace.records.map(r => r.stageId), ['diverge', 'ripple']);
    assert.equal(trace.final.immediate, immediate);
    assert.equal(trace.final.longTerm, longTerm);
    assert.equal(replayTrace(CONSEQUENCE_PIPELINE, JSON.parse(JSON.stringify(trace))).matches, true);
    assert.notEqual(trace.records[0]!.seed, trace.records[1]!.seed, 'each stage has its own seed');
  });

  it('consequences differ from the parent instead of rewording it', () => {
    const parent = root();
    const b = branchWithCause({ possibility: parent, category: 'society', decision: 'Open the harbor to all' });
    const parentText = JSON.stringify(parent);
    assert.ok(!parentText.includes(b.cause!.consequences.immediate));
    assert.ok(!parentText.includes(b.cause!.consequences.longTerm));
    assert.notEqual(b.description, parent.description);
  });

  it('refuses an identifier collision with a different world and leaves the session unchanged', () => {
    const s = portal(ELECTRICITY);
    const parent = s.possibilities[0]!;
    const expected = branchWithCause({ possibility: parent, category: 'society', decision: 'Share it' });
    const forged = { ...s.possibilities[1]!, id: expected.id, parentIds: [] as string[] };
    const tampered = { ...s, possibilities: [...s.possibilities, forged] };
    const frozen = JSON.stringify(tampered);
    assert.throws(() => continueCausally(tampered, parent.id, 'society', 'Share it'), /already uses this branch identifier/);
    assert.equal(JSON.stringify(tampered), frozen);
  });

  it('a failed branch request does not change the session it was given', () => {
    const s = portal(ELECTRICITY);
    const frozen = JSON.stringify(s);
    assert.throws(() => continueCausally(s, s.possibilities[0]!.id, 'not-a-category'));
    assert.equal(JSON.stringify(s), frozen);
  });
});

describe('comparing worlds', () => {
  const explore = () => {
    let s = portal('What if dinosaurs never went extinct?');
    const root = s.possibilities[0]!;
    let r = continueCausally(s, root.id, 'society', 'Protect the shared routes and records'); s = r.session; const a = r.branchId;
    r = continueCausally(s, root.id, 'economy', 'Charge tolls at every crossing'); s = r.session; const b = r.branchId;
    r = continueCausally(s, a, 'culture'); s = r.session; const c = r.branchId;
    return { s, root, a, b, c };
  };

  it('compares sibling branches against their shared origin', () => {
    const { s, root, a, b } = explore();
    const cmp = compareWorlds(s, [a, b]);
    assert.deepEqual(cmp.sharedOrigin, { id: root.id, title: root.title });
    assert.deepEqual(cmp.worlds.map(w => w.divergence), ['Protect the shared routes and records', 'Charge tolls at every crossing']);
    assert.ok(cmp.worlds.every(w => w.immediate && w.longTerm && w.status === 'recorded'));
    for (const rule of root.portalWorld!.rules) assert.ok(cmp.sharedFacts.includes(rule));
    assert.deepEqual(cmp.worlds[0]!.onlyHere, ['Decision: Protect the shared routes and records']);
    assert.deepEqual(cmp.worlds[1]!.onlyHere, ['Decision: Charge tolls at every crossing']);
    assert.deepEqual(cmp.worlds.map(w => w.generations), [1, 1]);
  });

  it('compares up to four worlds across generations, including the original', () => {
    const { s, root, a, b, c } = explore();
    const cmp = compareWorlds(s, [root.id, a, b, c]);
    assert.equal(cmp.worlds.length, 4);
    assert.equal(cmp.sharedOrigin!.id, root.id);
    assert.equal(cmp.worlds[0]!.divergence, 'Original world');
    assert.equal(cmp.worlds[0]!.longTerm, '', 'original worlds have no recorded longer-term consequence');
    assert.equal(cmp.worlds[3]!.generations, 2);
    assert.equal(compareWorlds(s, [a, c]).sharedOrigin!.id, a, 'a world compared with its own descendant shares itself');
  });

  it('reports worlds with no shared origin and rejects bad selections', () => {
    const { s, a } = explore();
    const otherRoot = s.possibilities.find(p => !p.parentIds.length && p.id !== s.possibilities[0]!.id)!;
    assert.equal(compareWorlds(s, [a, otherRoot.id]).sharedOrigin, null);
    assert.throws(() => compareWorlds(s, [a]), /two to four/);
    assert.throws(() => compareWorlds(s, [a, a]), /two to four/);
    assert.throws(() => compareWorlds(s, s.possibilities.slice(0, 5).map(p => p.id)), /two to four/);
    assert.throws(() => compareWorlds(s, [a, 'gone']), /no longer in this exploration/);
  });

  it('compares older branches honestly, without inventing consequences', () => {
    let s = createSession({ text: ELECTRICITY, mode: 'what-if', seed: 42 });
    s = continueExploration(s, s.possibilities[0]!.id, 'Society', 'Share resources');
    const legacy = s.possibilities.at(-1)!;
    const r = continueCausally(s, s.possibilities[0]!.id, 'society', 'Ban it');
    const cmp = compareWorlds(r.session, [legacy.id, r.branchId]);
    assert.equal(cmp.worlds[0]!.status, 'reconstructed');
    assert.equal(cmp.worlds[0]!.longTerm, '');
    assert.equal(cmp.worlds[1]!.status, 'recorded');
  });
});
