import { pathToFileURL } from 'node:url';
import { StrategyError } from '@workspace/possibility-engine/core';
import { createWarmup } from './warmup';

const USAGE = 'Usage: pnpm --filter @workspace/engine-starter start -- --theme "lighthouse" [--count 3] [--minutes 10] [--seed 42] [--json]';

interface Parsed { theme?: string; count?: number; minutes?: number; seed?: number; json: boolean }

function parseArgs(argv: string[]): Parsed | string {
  const parsed: Parsed = { json: false };
  for (let i = 0; i < argv.length; i++) {
    const flag = argv[i]!;
    if (flag === '--') continue;
    if (flag === '--json') { parsed.json = true; continue; }
    const value = argv[++i];
    if (value === undefined) return `Missing value for ${flag}.`;
    if (flag === '--theme') parsed.theme = value;
    else if (flag === '--count' || flag === '--minutes' || flag === '--seed') {
      const number = Number(value);
      if (value.trim() === '' || !Number.isFinite(number)) return `${flag} needs a number.`;
      parsed[flag.slice(2) as 'count' | 'minutes' | 'seed'] = number;
    } else return `Unknown option ${flag}.`;
  }
  return parsed;
}

/** Testable entry point. Returns the process exit code and writes through `write`. */
export function main(argv: string[], write: (line: string) => void = console.log): number {
  const parsed = parseArgs(argv);
  if (typeof parsed === 'string') { write(`${parsed}\n${USAGE}`); return 2; }
  try {
    const { theme, count, minutes, seed, json } = parsed;
    const run = createWarmup({ theme, count, minutes }, seed);
    if (json) { write(JSON.stringify(run, null, 2)); return 0; }
    write(`Writing warm-up: ${run.output.theme} (strategy ${run.strategyId}, seed ${run.seed})`);
    run.output.exercises.forEach((e, i) => write(`\n${i + 1}. ${e.prompt}\n   Constraint: ${e.constraint}\n   Time: ${e.minutes} minutes`));
    return 0;
  } catch (error) {
    if (!(error instanceof StrategyError)) throw error;
    write(`${error.message}\n${USAGE}`);
    return 1;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = main(process.argv.slice(2));
}
