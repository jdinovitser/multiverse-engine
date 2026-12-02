/**
 * A complete example strategy that has nothing to do with "what if" or "make it weird".
 *
 * It shows the three things a developer writes:
 *   1. an input type and a parser that validates untrusted input,
 *   2. an output type,
 *   3. a `generate` function that draws all randomness from the supplied context.
 *
 * Everything else (seeding, validation order, error codes) comes from the engine.
 */
import { defineStrategy, invalid, runStrategy, valid, type StrategyRun } from '@workspace/possibility-engine/core';

export const MINUTES = [5, 10, 15] as const;
export type Minutes = (typeof MINUTES)[number];

export interface WarmupInput { theme: string; count: number; minutes: Minutes }
export interface WarmupExercise { id: string; prompt: string; constraint: string; minutes: Minutes }
export interface WarmupOutput { theme: string; exercises: WarmupExercise[] }

const OPENINGS = [
  'Describe {theme} from the point of view of someone seeing it for the last time.',
  'Write a scene in which {theme} is the only thing two strangers have in common.',
  'Start with the sentence "Nobody warned me about {theme}" and keep going.',
  'Write a letter to {theme} explaining why you are leaving.',
  'Tell the story of {theme} as if it were a rumor passed down three generations.',
  'Write the instructions for {theme}, but every step is slightly wrong.',
];
const CONSTRAINTS = [
  'Use no adjectives.',
  'Every sentence must be shorter than the one before it.',
  'Include one smell and one sound.',
  'Do not use the letter "e" in the first line.',
  'End with a question.',
  'Write only in dialogue.',
];

export const warmupStrategy = defineStrategy<WarmupInput, WarmupOutput>({
  id: 'writing-warmup',

  parseInput(raw) {
    if (!raw || typeof raw !== 'object') return invalid('Provide a theme, for example { "theme": "lighthouse" }.');
    const { theme, count = 3, minutes = 10 } = raw as Record<string, unknown>;
    if (typeof theme !== 'string') return invalid('The theme must be text.');
    const clean = theme.normalize('NFKC').replace(/\s+/g, ' ').trim();
    if (clean.length < 2 || clean.length > 80) return invalid('The theme must be between 2 and 80 characters.');
    if (!/\p{L}/u.test(clean)) return invalid('The theme must include at least one letter.');
    if (typeof count !== 'number' || !Number.isInteger(count) || count < 1 || count > 5) return invalid('Ask for 1 to 5 exercises.');
    if (!MINUTES.includes(minutes as Minutes)) return invalid(`Choose ${MINUTES.join(', ')} minutes.`);
    return valid({ theme: clean, count, minutes: minutes as Minutes });
  },

  generate({ theme, count, minutes }, context) {
    // Shuffle indexes with the seeded stream so one run never repeats a prompt.
    const openings = [...OPENINGS];
    const exercises = Array.from({ length: count }, (_, index): WarmupExercise => {
      const opening = openings.splice(Math.floor(context.rng() * openings.length), 1)[0]!;
      const constraint = context.pick(CONSTRAINTS);
      const prompt = opening.replaceAll('{theme}', theme);
      return { id: `w-${context.hash(`${theme}:${context.seed}:${index}`).toString(36)}`, prompt, constraint, minutes };
    });
    return { theme, exercises };
  },

  validateOutput: output =>
    output.exercises.length > 0 && output.exercises.every(e => e.prompt && e.constraint)
      && new Set(output.exercises.map(e => e.prompt)).size === output.exercises.length
      ? null
      : 'The warm-up must contain distinct, complete exercises.',
});

/** Convenience wrapper: run the strategy. Pass `seed` to reproduce a run exactly. */
export function createWarmup(input: unknown, seed?: number): StrategyRun<WarmupOutput> {
  return runStrategy(warmupStrategy, input, seed === undefined ? {} : { seed });
}
