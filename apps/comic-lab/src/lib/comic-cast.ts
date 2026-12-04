import type { CastMember, Character, CharacterRelationship } from './models';
import type { ComicCharacter } from './comic-models';
import { hash } from './narrative-data';

const COLORS: Record<string, string> = { red: '#c54445', blue: '#386aa8', green: '#64885c', purple: '#8057a0', violet: '#8057a0', orange: '#db8449', yellow: '#e9bc4e', gold: '#d4ab4b', black: '#292937', white: '#e9e4d8', silver: '#a9b8c1', pink: '#db8cab', brown: '#805339' };
const shades = ['#d9ab83', '#986345', '#ecc5a6', '#674535'];
function colorNear(text: string, subject: string, fallback: string): string {
  for (const [name, value] of Object.entries(COLORS)) {
    if (new RegExp(`\\b${name}\\s+(?:[\\w-]+\\s+){0,2}(?:${subject})\\b|\\b(?:${subject})\\s+(?:is\\s+)?${name}\\b`, 'i').test(text)) return value;
  }
  return fallback;
}
/** A small, honest vector design vocabulary, frozen into the book at creation. */
export function characterReference(member: CastMember, original?: Character, relationships: CharacterRelationship[] = [], everyone: Character[] = []): ComicCharacter {
  const h = hash(member.id + member.name);
  const appearance = member.appearance || original?.appearance || `${member.category} with a distinctive scarf`;
  const description = `${appearance} ${original?.species || ''}`;
  const silhouette = /robot|android|mechanical/i.test(description) ? 'robot'
    : /ghost|spirit|spectral|phantom/i.test(description) ? 'spirit'
    : member.category === 'Monster' || member.category === 'Mysterious Creature' ? 'monster' : 'human';
  const palette = ['#c45b55', '#547ba0', '#8a69a1', '#658565', '#c6934c'];
  return {
    id: member.id, sourceId: original?.id || member.id, name: member.name, category: member.category,
    appearance, silhouette,
    skinColor: colorNear(description, 'skin|fur|scales|face', silhouette === 'monster' ? '#93aa76' : silhouette === 'spirit' ? '#a2c9c5' : silhouette === 'robot' ? '#aab5c0' : shades[h % shades.length]!),
    hairColor: colorNear(description, 'hair|curls|braids', '#493743'),
    costumeColor: colorNear(description, 'coat|cloak|cape|suit|jacket|shirt|robe|robes|armor|armour|dress', palette[h % palette.length]!),
    accentColor: palette[(h + 2) % palette.length]!,
    hairStyle: /bald|no hair/i.test(appearance) ? 'bald' : /long hair|braid|ponytail/i.test(appearance) ? 'long' : /curl|wavy/i.test(appearance) ? 'wavy' : 'short',
    accessory: /glasses|spectacles/i.test(appearance) ? 'glasses' : /hat|cap\b/i.test(appearance) ? 'hat' : /horn/i.test(appearance) ? 'horns' : /scarf/i.test(appearance) ? 'scarf' : /cape|cloak/i.test(appearance) || member.category === 'Hero' ? 'cape' : silhouette === 'monster' ? 'horns' : 'none',
    personality: member.personality.slice(0, 4000), powers: member.powers.slice(0, 4000),
    weakness: member.weaknesses.slice(0, 4000), motivation: member.motivation.slice(0, 4000),
    relationships: relationships.filter(r => r.fromId === member.id || r.toId === member.id).map(r => {
      const other = everyone.find(c => c.id === (r.fromId === member.id ? r.toId : r.fromId));
      return `${member.name} — ${r.type} — ${other?.name || 'an established acquaintance'}: ${r.description}`.slice(0, 4000);
    }),
  };
}

export function starterReferences(concept: string): ComicCharacter[] {
  return [
    { id: `starter-${hash(concept)}-rowan`, name: 'Rowan', category: 'Hero', appearance: 'Short dark hair, a red coat and a gold scarf', powers: 'Careful observation and practical ingenuity; no supernatural powers.', weaknesses: 'Cannot solve a problem without listening to other people.', personality: 'Curious and thoughtful', motivation: 'Help the people caught up in this adventure.' },
    { id: `starter-${hash(concept)}-pip`, name: 'Pip', category: 'Monster', appearance: 'Green skin, small horns, a blue jacket and round glasses', powers: 'Excellent hearing and a talent for spotting tiny details.', weaknesses: 'Loud noises make it difficult to concentrate.', personality: 'Loyal, excitable and a little nervous', motivation: 'Keep a promise to Rowan.' },
  ].map(c => ({ ...characterReference({ ...c, concept, secret: '', home: '', origin: '', backstory: '' }), sourceId: '' }));
}
