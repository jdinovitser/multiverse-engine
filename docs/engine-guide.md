# Possibility Engine Guide

The public entry is `packages/possibility-engine/index.ts`; all contracts are exported from `types.ts`.

```ts
import {
  generatePossibilities, createSession, continueExploration,
  mutatePossibility, combinePossibilities, comparePossibilities,
  createCheckpoint, restoreCheckpoint,
} from '../packages/possibility-engine';

const input = {
  text: 'What if humans never needed sleep?',
  mode: 'what-if' as const,
  seed: 42,
};
const result = generatePossibilities(input);
const session = createSession(input);
const branched = continueExploration(
  session, session.possibilities[0]!.id, 'Everyday Life',
  'Let local communities choose their response',
);
```

## Contracts

- `EngineInput`: premise, mode, optional seed, weirdness, and textual constraints.
- `EngineContext`: extracted keywords, classification, normalized constraints, and extension fields for ancestor/decision context.
- `GenerationStrategy`: a mode and synchronous generator returning possibilities.
- `Possibility`: narrative fields, category descriptions, features, questions, decisions, theme, parent IDs, seed, scores, original input, operation, and mode.
- `ExplorationSession`: all possibilities, history, favorites, checkpoints, selection, and timestamps.
- `ComparisonResult`: aligned named dimensions rather than two undifferentiated essays.

## Reproducibility

The same normalized text, mode, weirdness, seed, and constraints reproduce generation content and IDs. Session timestamps are intentionally not deterministic. Branches, combinations, and mutations accept explicit seeds. Choose another seed for variation without changing or deleting earlier records.

## Extensions

Add curated world knowledge in `knowledge.ts`, or create another strategy implementing `GenerationStrategy`. Keep output valid and ensure each direction has a different causal lens, not merely a new name.

Constraints are carried as explicit narrative boundaries. They are not an automated general-purpose constraint solver. Classification is keyword-based and cannot reliably understand negation or every unusual interpretation. Use unknown-topic notices and never present speculative prose as factual prediction.

## Scores

`calculateDiversity` averages pairwise Jaccard distance between content token sets and scales to 0–100. It is a lexical indicator, not a semantic quality guarantee. Surprise is an editorial score affected by generation strategy and weirdness, not a statistical estimate.

## Storage

`saveSession`, `loadSessions`, and `deleteSession` are browser adapters separated from pure generation. They throw actionable errors on blocked storage, invalid collections, or quota failures. Checkpoints should be restored through the engine rather than parsed by components.
