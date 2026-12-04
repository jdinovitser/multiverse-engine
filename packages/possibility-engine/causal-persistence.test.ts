import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { sessionDocument } from '../../artifacts/api-server/src/lib/project-validation';
import { continueExploration } from './index';
import { createPortalSession, recordWorldDiscovery } from './facility';
import { continueCausally, explainPossibility } from './causal';
import { sessionToGraph } from './session-graph';
import type { ExplorationSession } from './types';

// The save service stores the session document as JSON after this validation.
const saveAndReload = (s: ExplorationSession): ExplorationSession => {
  const parsed = sessionDocument.safeParse(JSON.parse(JSON.stringify(s)));
  assert.ok(parsed.success, parsed.success ? '' : JSON.stringify(parsed.error.issues));
  return JSON.parse(JSON.stringify(parsed.data)) as ExplorationSession;
};

describe('causal branches through the existing save validation', () => {
  it('accepts a multi-generation causal session and keeps lineage and explanations after reload', () => {
    let s = createPortalSession({ text: 'What if the ocean floated above the clouds?', mode: 'what-if', seed: 42 });
    let r = continueCausally(s, s.possibilities[0]!.id, 'society', 'Open the rain corridors to everyone'); s = r.session;
    r = continueCausally(s, r.branchId, 'economy'); s = r.session;
    s = recordWorldDiscovery(s, r.branchId, 'location', 5);
    const reloaded = saveAndReload(s);
    assert.deepEqual(sessionToGraph(reloaded), sessionToGraph(s));
    assert.equal(explainPossibility(reloaded, r.branchId)!.status, 'recorded');
    assert.deepEqual(reloaded.possibilities.find(p => p.id === r.branchId)!.cause, s.possibilities.find(p => p.id === r.branchId)!.cause);
  });

  it('still accepts sessions saved before causes existed, and mixed old and new branches', () => {
    let s = createPortalSession({ text: 'What if dinosaurs never went extinct?', mode: 'what-if', seed: 7 });
    s = continueExploration(s, s.possibilities[0]!.id, 'Society', 'Share resources');
    const old = saveAndReload(s);
    assert.ok(old.possibilities.every(p => p.cause === undefined));
    const mixed = continueCausally(old, old.possibilities.at(-1)!.id, 'culture').session;
    const reloaded = saveAndReload(mixed);
    assert.equal(explainPossibility(reloaded, old.possibilities.at(-1)!.id)!.status, 'reconstructed');
    assert.equal(explainPossibility(reloaded, reloaded.possibilities.at(-1)!.id)!.status, 'recorded');
  });
});
