export function hash(value: string): number {
  let h = 2166136261;
  for (const character of value) { h ^= character.charCodeAt(0); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
export function random(seed: number): () => number {
  let state = seed >>> 0;
  return () => { state += 0x6D2B79F5; let t = state; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
export function pick<T>(items: readonly T[], rng: () => number): T { return items[Math.floor(rng() * items.length)]!; }
