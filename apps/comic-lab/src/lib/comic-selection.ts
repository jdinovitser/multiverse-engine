import type { Character, Team } from './models';

export interface ComicCastSelection { characterIds: string[]; teamIds: string[]; starterCast: boolean }
export function selectedComicCastIds(characterIds: string[], teamIds: string[], teams: Team[]): string[] {
  return [...new Set([...characterIds, ...teams.filter(t => teamIds.includes(t.id)).flatMap(t => t.members.map(m => m.characterId))])];
}
export function initialComicCastSelection(characterId: string | null, teamId: string | null, characters: Character[], teams: Team[]): ComicCastSelection {
  const characterIds = characters.some(c => c.id === characterId) ? [characterId!] : [];
  const teamIds = teams.some(t => t.id === teamId && t.members.length > 0) ? [teamId!] : [];
  return { characterIds, teamIds, starterCast: characters.length === 0 && !teamIds.length };
}
