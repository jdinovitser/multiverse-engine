import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { addToSession, combinePossibilities, continueExploration, createSession, mutatePossibility } from './index';
import { depthOf, lineageOf, parentsOf, rootsOf, validateGraph } from './graph';
import { sessionToGraph } from './session-graph';

describe('session to graph', () => {
  const base = createSession({ text: 'What if humanity had discovered electricity 500 years earlier?', mode: 'what-if', seed: 42 });
  const [first, second] = base.possibilities;

  it('turns a real exploration with decisions, categories and a combination into a valid graph', () => {
    let session = continueExploration(base, first!.id, 'society', 'Let local communities choose');
    const decided = session.possibilities.find(p => p.operation === 'Decision: Let local communities choose')!;
    session = continueExploration(session, first!.id, 'technology');
    const explored = session.possibilities.find(p => p.operation === 'Explore technology')!;
    const combined = combinePossibilities({ first: decided, second: second!, seed: 5 });
    session = addToSession(session, combined, 'Combine two');

    const before = JSON.stringify(session);
    const { graph, unresolved } = sessionToGraph(session);
    assert.equal(JSON.stringify(session), before, 'the session must not be changed');
    assert.deepEqual(unresolved, []);
    assert.deepEqual(validateGraph(graph), []);
    assert.equal(graph.nodes.length, session.possibilities.length);
    assert.deepEqual(rootsOf(graph).sort(), base.possibilities.map(p => p.id).sort());

    const decisionEdge = graph.edges.find(e => e.to === decided.id)!;
    assert.equal(decisionEdge.kind, 'causes');
    assert.equal(decisionEdge.label, 'Let local communities choose');
    assert.equal(decisionEdge.from, first!.id);
    assert.equal(graph.edges.find(e => e.to === explored.id)!.kind, 'causes');
    assert.deepEqual(parentsOf(graph, combined.id).sort(), [decided.id, second!.id].sort());
    assert.ok(graph.edges.filter(e => e.to === combined.id).every(e => e.kind === 'combines'));
    assert.deepEqual(lineageOf(graph, decided.id), [first!.id, decided.id]);
    assert.equal(depthOf(graph, decided.id), 1);
    assert.equal(depthOf(graph, combined.id), 1, 'depth counts edges from the nearest root, and one parent of the combination is a root');
    assert.equal(graph.nodes.find(n => n.id === decided.id)!.origin, first!.id);
  });

  it('marks favorites and maps Make It Weird derivations as plain derives edges', () => {
    const weird = createSession({ text: 'an umbrella', mode: 'make-it-weird', seed: 11 });
    const idea = weird.possibilities[0]!;
    const mutated = mutatePossibility({ possibility: idea, operation: 'Make it stranger', seed: 3 });
    const session = { ...addToSession(weird, mutated, 'Make it stranger'), favorites: [mutated.id] };
    const { graph, unresolved } = sessionToGraph(session);
    assert.deepEqual(unresolved, []);
    const edge = graph.edges.find(e => e.to === mutated.id)!;
    assert.equal(edge.kind, 'derives');
    assert.equal(edge.label, 'Make it stranger');
    assert.equal(graph.nodes.find(n => n.id === mutated.id)!.data.favorite, true);
    assert.equal(graph.nodes.find(n => n.id === idea.id)!.data.favorite, false);
  });

  it('reports lineage it cannot link instead of failing or inventing nodes', () => {
    const orphan = { ...base.possibilities[0]!, id: 'orphan', parentIds: ['missing-parent'] };
    const duplicate = { ...base.possibilities[1]! };
    const cyclicA = { ...base.possibilities[2]!, id: 'ca', parentIds: ['cb'] };
    const cyclicB = { ...base.possibilities[2]!, id: 'cb', parentIds: ['ca'] };
    const { graph, unresolved } = sessionToGraph({ favorites: [], possibilities: [...base.possibilities, orphan, duplicate, cyclicA, cyclicB] });
    assert.equal(graph.nodes.find(n => n.id === 'orphan') !== undefined, true);
    const reasons = unresolved.map(u => u.reason).join(' | ');
    assert.match(reasons, /missing-parent/);
    assert.match(reasons, /already exists/);
    assert.match(reasons, /cycle/);
    assert.deepEqual(validateGraph(graph), []);
  });
});
