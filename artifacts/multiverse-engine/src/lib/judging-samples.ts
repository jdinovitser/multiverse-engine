import { generatePossibilities, mutatePossibility } from '../../../../packages/possibility-engine/index';
import type { Possibility } from '../../../../packages/possibility-engine/types';
export type { Possibility } from '../../../../packages/possibility-engine/types';

/** Real engine output in memory only: no saves, API requests or paid generation.
 * Used as a clearly labeled sample, not as a screenshot of a saved project. */
export function createUmbrellaSample() {
  return generatePossibilities({
    text: 'an umbrella', mode: 'make-it-weird', weirdness: 2, seed: 42,
  }).possibilities;
}

export function varyUmbrellaSample(original: Possibility) {
  return mutatePossibility({ possibility: original, operation: 'Make it stranger', seed: 42 });
}
