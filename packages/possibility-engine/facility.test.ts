import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { createSession, addToSession, createCheckpoint, restoreCheckpoint } from './index';
import {
  DEFAULT_EXPERIMENT_SETTINGS as defaults, EXPERIMENT_TYPES, PORTAL_EXAMPLES,
  generateLabExperiments, createLabSession, addLabRun, makeExperimentStranger,
  surpriseExperiment, portalPremiseFor, createPortalSession, getPortalWorld,
  discoverInWorld, recordWorldDiscovery, changePortalRule,
} from './facility';
import { sessionDocument } from '../../artifacts/api-server/src/lib/project-validation';
import { projectHref } from '../../lib/creative-platform-react/src/lib/projects';
import type { ExperimentSettings } from './facility-types';

const lab = () => createLabSession({ text: 'A dinosaur discovers electricity', mode: 'make-it-weird', seed: 3 }, defaults);
const worldSession = () => createPortalSession({ text: PORTAL_EXAMPLES[0]!, mode: 'what-if', seed: 13 });
describe('Optional laboratory experiments', () => {
  it('creates three distinct, reproducible experiments with useful classified results', () => {
    const a = generateLabExperiments('A dinosaur discovers electricity', defaults, 3);
    assert.deepEqual(a, generateLabExperiments('A dinosaur discovers electricity', defaults, 3));
    assert.equal(new Set(a.map(p => p.id)).size, 3);
    assert.equal(new Set(a.map(p => p.description)).size, 3);
    assert.ok(a.every(p => /dinosaur/i.test(p.originalInput) && /footsteps/i.test(p.description)));
    assert.ok(a.every(p => p.experiment?.classification === 'Invention' && p.experiment.safetyNote));
  });
  it('supports every output type and makes every dial affect actual content, not just a score', () => {
    for (const { id } of EXPERIMENT_TYPES) {
      const results = generateLabExperiments('A library of self-rewriting books', { ...defaults, type: id }, 5);
      assert.equal(results[0]!.experiment!.settings.type, id);
      assert.match(results[0]!.description, /librar|ink/i);
    }
    const base = generateLabExperiments('a cloud', defaults, 9)[0]!;
    for (const key of ['chaos', 'imagination', 'distortion', 'unexpectedness'] as const) {
      const changed = generateLabExperiments('a cloud', { ...defaults, [key]: 3 }, 9)[0]!;
      assert.notDeepEqual([base.description, base.changed, base.twist, base.experiment!.method], [changed.description, changed.changed, changed.twist, changed.experiment!.method], key);
    }
  });
  it('rejects incomplete inputs, invalid dials and non-finite seeds', () => {
    assert.throws(() => generateLabExperiments('ab', defaults, 1));
    assert.throws(() => generateLabExperiments('a cloud', { ...defaults, chaos: 4 } as unknown as ExperimentSettings, 1));
    assert.throws(() => generateLabExperiments('a cloud', { ...defaults, type: 'unknown' } as unknown as ExperimentSettings, 1));
    assert.throws(() => generateLabExperiments('a cloud', defaults, Infinity));
  });
  it('appends runs without replacing earlier experiments, favorites or checkpoints', () => {
    const a = { ...lab(), favorites: [lab().possibilities[0]!.id] };
    const checked = createCheckpoint(a, 'Before the next trial');
    const next = addLabRun(checked, 'a cloud with opinions', { ...defaults, type: 'character' }, 4);
    assert.equal(next.possibilities.length, 6);
    assert.deepEqual(next.possibilities.slice(0, 3), checked.possibilities);
    assert.deepEqual(next.favorites, checked.favorites);
    assert.deepEqual(next.checkpoints, checked.checkpoints);
    assert.equal(next.uiState!.labPrompt, 'a cloud with opinions');
    assert.equal(next.selectedId, next.possibilities[3]!.id);
    const restored = restoreCheckpoint(next, checked.checkpoints[0]!.id);
    assert.deepEqual(restored.possibilities.slice(0, 3), checked.possibilities);
    assert.equal(restored.possibilities.length, 6, 'Restoring a checkpoint must retain later discoveries.');
    assert.throws(() => addLabRun(next, 'a cloud with opinions', { ...defaults, type: 'character' }, 4));
  });
  it('makes a stranger child without changing its source and honestly caps strangeness', () => {
    const source = lab().possibilities[0]!, snapshot = structuredClone(source);
    const next = makeExperimentStranger(source, 5);
    assert.notEqual(next.title, source.title);
    assert.deepEqual(source, snapshot);
    assert.deepEqual(next.parentIds, [source.id]);
    assert.equal(next.originalInput, source.originalInput);
    assert.equal(next.experiment!.settings.chaos, 3);
    assert.equal(next.experiment!.settings.unexpectedness, 3);
    assert.throws(() => makeExperimentStranger(next, 6), /maximum/);
  });
  it('produces diverse surprises without an immediate repeat and hands off only a bounded premise', () => {
    const prompts = Array.from({ length: 48 }, (_, n) => surpriseExperiment(n));
    assert.equal(new Set(prompts).size, 48);
    assert.notEqual(surpriseExperiment(0, prompts[0]), prompts[0]);
    const source = lab().possibilities[0]!, before = structuredClone(source);
    const premise = portalPremiseFor(source);
    assert.ok(premise.startsWith('What if '));
    assert.ok(premise.length <= 500);
    assert.match(premise, /dinosaur/i);
    assert.deepEqual(source, before);
  });
  it('reopens laboratory records and drafts in the lab without changing ordinary project routing', () => {
    assert.match(projectHref({ id: 'my-lab', mode: 'make-it-weird', session: lab() }), /^\/lab\?project=my-lab$/);
    const draft = { ...lab(), possibilities: [], draft: true };
    assert.match(projectHref({ id: 'draft', mode: 'make-it-weird', session: draft }), /^\/lab/);
    assert.equal(projectHref({ id: 'old', mode: 'make-it-weird' }), '/create?project=old');
    assert.equal(projectHref({ id: 'world', mode: 'what-if' }), '/explore?project=world');
  });
});

describe('Persistent portal worlds', () => {
  it('gives all eight requested premises specific identities, coherent rules, stories and exploration', () => {
    const keys = new Set<string>();
    for (const text of PORTAL_EXAMPLES) {
      const session = createPortalSession({ text, mode: 'what-if', seed: 13 });
      assert.equal(session.possibilities.length, 3);
      assert.equal(session.selectedId, session.possibilities[0]!.id);
      const p = session.possibilities[0]!, w = getPortalWorld(p);
      assert.notEqual(w.profile, 'unmapped');
      keys.add(w.profile);
      assert.equal(w.premise, text);
      assert.ok(w.rules.length >= 3 && w.story.length > 100 && w.life.length > 50);
      assert.ok(sessionDocument.safeParse(session).success);
      for (const kind of ['location', 'character', 'secret'] as const) {
        const updated = discoverInWorld(p, kind, 10);
        assert.equal(updated.id, p.id);
        assert.deepEqual(updated.portalWorld!.discoveries[0]!.ruleSnapshot, w.rules);
        assert.ok(updated.portalWorld!.discoveries[0]!.body.includes(w.rules[0]!));
      }
    }
    assert.equal(keys.size, 8);
  });
  it('does not confuse floating oceans with vanished oceans or living clouds with generic ocean worlds', () => {
    const a = worldSession().possibilities[0]!;
    assert.equal(a.portalWorld!.profile, 'sky-ocean');
    assert.match(a.changed, /remains suspended/);
    assert.ok(!/oceans? (?:has|have) (?:gone|disappeared)/i.test(a.description));
    const cloud = createPortalSession({ text: 'What if clouds were alive?', mode: 'what-if', seed: 5 }).possibilities[0]!;
    assert.equal(cloud.portalWorld!.profile, 'living-clouds');
    const old = createPortalSession({ text: 'What if the oceans disappeared?', mode: 'what-if', seed: 5 }).possibilities[0]!;
    assert.equal(old.portalWorld!.profile, 'unmapped');
    assert.ok(!old.description.includes('hangs above'));
  });
  it('accumulates and reopens discoveries without changing the premise, original world or active rules', () => {
    const session = worldSession(), first = session.possibilities[0]!, before = structuredClone(first);
    let p = discoverInWorld(first, 'location', 1);
    p = discoverInWorld(p, 'character', 2);
    p = discoverInWorld(p, 'secret', 3);
    assert.equal(p.portalWorld!.discoveries.length, 3);
    assert.ok(p.portalWorld!.discoveries[1]!.body.includes(p.portalWorld!.discoveries[0]!.title));
    assert.deepEqual(p.portalWorld!.rules, before.portalWorld!.rules);
    assert.equal(p.originalInput, first.originalInput);
    assert.deepEqual(first, before);
    const saved = recordWorldDiscovery(session, first.id, 'location', 1);
    const reopened = sessionDocument.parse(JSON.parse(JSON.stringify(saved)));
    assert.deepEqual(reopened.possibilities.map(p => p.id), session.possibilities.map(p => p.id));
    assert.deepEqual(reopened.possibilities[0]!.portalWorld, discoverInWorld(first, 'location', 1).portalWorld);
    assert.equal(saved.uiState!.activeDiscoveryId, saved.possibilities[0]!.portalWorld!.discoveries[0]!.id);
  });
  it('adds distinct locations and stops safely at the sixty-discovery limit', () => {
    let p = worldSession().possibilities[0]!;
    for (let n = 0; n < 60; n++) p = discoverInWorld(p, 'location', n);
    assert.equal(new Set(p.portalWorld!.discoveries.map(d => d.id)).size, 60);
    assert.equal(new Set(p.portalWorld!.discoveries.map(d => d.title)).size, 60);
    const snapshot = structuredClone(p);
    assert.throws(() => discoverInWorld(p, 'location', 61), /sixty/);
    assert.deepEqual(p, snapshot);
    assert.throws(() => discoverInWorld(worldSession().possibilities[0]!, 'invalid' as never, 1));
  });
  it('changes exactly one rule in a separate world, retaining original discoveries and lineage', () => {
    const session = worldSession(), original = discoverInWorld(session.possibilities[0]!, 'location', 2);
    const before = structuredClone(original), option = original.portalWorld!.ruleChanges[0]!;
    const next = changePortalRule(original, option.id, 4);
    assert.notEqual(next.id, original.id);
    assert.equal(next.originalInput, original.originalInput);
    assert.deepEqual(next.parentIds, [original.id]);
    assert.equal(next.portalWorld!.rules.filter((r, n) => r !== original.portalWorld!.rules[n]).length, 1);
    assert.equal(next.portalWorld!.rules[0], original.portalWorld!.rules[0]);
    assert.equal(next.portalWorld!.discoveries.length, 0);
    assert.deepEqual(original, before);
    const final = addToSession(addToSession(session, original, 'explored'), next, 'changed rule');
    assert.ok(sessionDocument.safeParse(final).success);
    const child = discoverInWorld(next, 'secret', 9);
    assert.deepEqual(child.portalWorld!.discoveries[0]!.ruleSnapshot, next.portalWorld!.rules);
    assert.ok(child.portalWorld!.discoveries[0]!.body.includes(option.rule));
    assert.throws(() => changePortalRule(original, 'not-a-rule', 5));
  });
  it('adapts older projects read-only and acknowledges unknown topics without overwriting saved prose', () => {
    const old = createSession({ text: 'What if humans never needed sleep?', mode: 'what-if', seed: 1 }).possibilities[0]!, before = structuredClone(old);
    const w = getPortalWorld(old);
    assert.equal(w.profile, 'legacy');
    assert.equal(w.rules[0], old.changed);
    assert.deepEqual(old, before);
    const next = discoverInWorld(old, 'location', 6);
    assert.equal(next.description, old.description);
    assert.equal(next.portalWorld!.rules[0], old.changed);
    assert.deepEqual(old, before);
    const unknown = createPortalSession({ text: 'What if spoons had secret legal identities?', mode: 'what-if', seed: 5 }).possibilities[0]!;
    assert.equal(unknown.portalWorld!.profile, 'unmapped');
    assert.equal(unknown.portalWorld!.rules[0], unknown.changed);
  });
});

describe('Facility persistence and cost boundaries', () => {
  it('keeps optional lab metadata intact through the existing project validator', () => {
    const session = lab();
    const parsed = sessionDocument.parse(JSON.parse(JSON.stringify(session)));
    assert.deepEqual(parsed, session);
    assert.ok(!sessionDocument.safeParse({ ...session, input: { ...session.input, lab: { ...defaults, chaos: 9 } } }).success);
    assert.ok(!sessionDocument.safeParse({ ...session, uiState: { labSettings: { ...defaults, distortion: 0 } } }).success);
  });
  it('rejects bad world references, mismatched rules, duplicate discoveries and malformed metadata', () => {
    const s = worldSession(), p = discoverInWorld(s.possibilities[0]!, 'location', 1);
    const valid = recordWorldDiscovery(s, p.id, 'location', 1);
    const corrupt = (fn: (doc: any) => void) => { const copy = structuredClone(valid); fn(copy); assert.ok(!sessionDocument.safeParse(copy).success); };
    corrupt(d => d.possibilities[0].portalWorld.discoveries[0].ruleSnapshot[0] = 'A contradictory rule');
    corrupt(d => d.possibilities[0].portalWorld.discoveries.push(d.possibilities[0].portalWorld.discoveries[0]));
    corrupt(d => d.possibilities[0].portalWorld.premise = 'A different premise');
    corrupt(d => d.possibilities[0].portalWorld.ruleChanges[0].index = 100);
    corrupt(d => d.possibilities[0].portalWorld.lineage = { parentId: 'missing', before: 'Old rule', after: 'New rule' });
    corrupt(d => d.possibilities[0].portalWorld = null);
  });
  it('leaves pre-feature sessions valid and uses no provider, credential or image-generation requests', () => {
    assert.ok(sessionDocument.safeParse(createSession({ text: 'a coffee mug', mode: 'make-it-weird', seed: 2 })).success);
    for (const name of ['facility.ts', 'facility-types.ts', 'facility-worlds.ts']) {
      const source = readFileSync(new URL(name, import.meta.url), 'utf8');
      assert.ok(!/\bfetch\s*\(|\bXMLHttpRequest\b|AI_INTEGRATIONS_|OPENAI_API_KEY|api\.openai|images\/generations/.test(source));
    }
    const css = readFileSync(new URL('../../lib/creative-platform-react/src/styles/facility.css', import.meta.url), 'utf8');
    assert.ok(!/@import|https?:\/\//.test(css));
    const chamberCss = readFileSync(new URL('../../apps/what-if/src/styles/portal-chamber.css', import.meta.url), 'utf8');
    assert.ok(!/@import|https?:\/\//.test(chamberCss), 'The portal atmosphere must not load remote generation or image resources.');
    for (const name of ['world-environment.tsx', 'lab-machine.tsx', 'dimensional-portal.tsx']) {
      const app = name === 'lab-machine.tsx' ? 'make-it-weird' : 'what-if';
      const art = readFileSync(new URL(`../../apps/${app}/src/components/${name}`, import.meta.url), 'utf8');
      assert.ok(!/\bfetch\s*\(|https?:\/\/|AI_INTEGRATIONS_|OPENAI_API_KEY|images\/generations/.test(art));
    }
  });
});
