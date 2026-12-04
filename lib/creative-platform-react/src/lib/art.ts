/** Art direction helpers: static featured plates + seeded palettes for procedural illustrations. */

export const STATIC_ART = {
  entrance: { url: '/api/multiverse/art/entrance', title: 'The Brass Threshold', note: 'Entrance plate' },
  forest: { url: '/api/multiverse/art/forest', title: 'Lantern Grove', note: 'Explore plate' },
  lab: { url: '/api/multiverse/art/lab', title: 'The Specimen Workshop', note: 'Create plate' },
  ocean: { url: '/api/multiverse/art/ocean', title: 'Drowned Observatory', note: 'Archive plate' },
} as const;
export type StaticArtKey = keyof typeof STATIC_ART;

export function hashString(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function rng(seed: number) {
  let a = seed || 1;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface Palette { name: string; sky: [string, string, string]; far: string; mid: string; near: string; light: string; glow: string }

export const PALETTES: Palette[] = [
  { name: 'Ember tide', sky: ['#0b2a33', '#1d5560', '#f08a5d'], far: '#26505a', mid: '#15363f', near: '#0a1c22', light: '#ffd29a', glow: '#ff9a62' },
  { name: 'Jade dusk', sky: ['#0d1f1d', '#1f5a4c', '#c7e3a4'], far: '#2f6b5a', mid: '#1b4339', near: '#0b201c', light: '#f4f1c7', glow: '#9ff2c8' },
  { name: 'Rose basalt', sky: ['#1b1320', '#5a2b45', '#f2a7a0'], far: '#5b3a4e', mid: '#341f2f', near: '#160e17', light: '#ffe0c7', glow: '#ff8fa3' },
  { name: 'Brass desert', sky: ['#2a1a10', '#8a4b22', '#ffd68a'], far: '#a86a3a', mid: '#6b3c1e', near: '#2e180c', light: '#fff1c4', glow: '#ffc46b' },
  { name: 'Glacier ink', sky: ['#08182b', '#1f4a7a', '#b8e2ff'], far: '#3a6a96', mid: '#1c3c5e', near: '#0a1a2b', light: '#e8f7ff', glow: '#7fd0ff' },
  { name: 'Moss lantern', sky: ['#121a0e', '#3b5226', '#e9d77a'], far: '#4f6a34', mid: '#2c3f1d', near: '#11190b', light: '#fff4b0', glow: '#e8c84f' },
  { name: 'Coral abyss', sky: ['#061c22', '#0e4b57', '#ff9f80'], far: '#1b6670', mid: '#0f3d45', near: '#04161b', light: '#ffd9c2', glow: '#ff7f66' },
  { name: 'Saffron fog', sky: ['#2b2320', '#7a5d4b', '#f7d7a8'], far: '#8f7765', mid: '#56463c', near: '#221b17', light: '#fff2da', glow: '#ffb35c' },
];

export const BIOMES = ['ridges', 'floating isles', 'drowned city', 'arches', 'canopy', 'crystal spires'] as const;
export type Biome = (typeof BIOMES)[number];

export function worldSignature(seed: string) {
  const h = hashString(seed);
  return { h, palette: PALETTES[h % PALETTES.length], biome: BIOMES[(h >>> 5) % BIOMES.length] as Biome };
}

