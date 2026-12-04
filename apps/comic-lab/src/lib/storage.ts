import {
  labSchema, newLab, now, uid, type Character, type CharacterSnapshot, type LabData,
} from './models';
import { identityText } from './character-engine';
import { validateComic } from './comic-models';

// Entirely separate from the original apps' local-recovery and server-owned records.
export const STORAGE_KEY = 'comic-lab:universe:v1';
export interface StorageLike { getItem(key: string): string | null; setItem(key: string, value: string): void }
export interface LoadResult { data: LabData; error: string | null; recoveryRaw: string | null }

export function validateLab(value: unknown): LabData {
  const data = labSchema.parse(value);
  const characterIds = new Set(data.characters.map(c => c.id));
  const teamIds = new Set(data.teams.map(t => t.id));
  for (const [name, list] of Object.entries({ characters: data.characters, teams: data.teams, stories: data.stories, matchups: data.matchups, comics: data.comics, relationships: data.universe.relationships, locations: data.universe.locations, events: data.universe.events })) {
    if (new Set(list.map(i => i.id)).size !== list.length) throw new Error(`Duplicate ${name} identifiers. Export the original data before repair.`);
  }
  for (const c of data.characters) {
    if (c.history.some(r => r.snapshot.id !== c.id)) throw new Error('A character history belongs to a different character.');
  }
  for (const team of data.teams) {
    if (team.members.some(m => !characterIds.has(m.characterId))) throw new Error('A team references a missing character.');
    if (new Set(team.members.map(m => m.characterId)).size !== team.members.length) throw new Error('A team contains a duplicate member.');
    if (team.leaderId && !team.members.some(m => m.characterId === team.leaderId)) throw new Error('A team leader must be a member.');
    if (team.members.length && !team.leaderId) throw new Error('Choose a leader for a team with members.');
  }
  for (const rel of data.universe.relationships) {
    if (!characterIds.has(rel.fromId) || !characterIds.has(rel.toId) || rel.fromId === rel.toId) throw new Error('A relationship needs two different saved characters.');
  }
  for (const story of data.stories) {
    if (story.characterIds.some(id => !characterIds.has(id)) || story.teamIds.some(id => !teamIds.has(id))) throw new Error('A story has an invalid active character or team reference.');
    if (new Set(story.chapters.map(c => c.id)).size !== story.chapters.length) throw new Error('A story contains duplicate chapter identifiers.');
  }
  for (const m of data.matchups) if (m.characterIds.some(id => !characterIds.has(id))) throw new Error('A matchup has an invalid active character reference.');
  for (const comic of data.comics) validateComic(comic);
  return data;
}
export function parseLab(raw: string): LabData {
  let value: unknown;
  try { value = JSON.parse(raw); } catch { throw new Error('Comic Lab could not read its saved JSON. The original data has not been replaced. Export it before attempting recovery.'); }
  if (!value || typeof value !== 'object' || !('schemaVersion' in value) || ![1, 2].includes(value.schemaVersion as number)) {
    throw new Error('This Comic Lab data uses an unsupported format. It has not been changed. Keep an export and reopen it with a compatible version.');
  }
  // Upgrade in memory only. The original is untouched until a successful explicit save.
  // Older app tabs reject v2 rather than silently discarding the new comic collection.
  const migrated = value.schemaVersion === 1 ? { ...value, schemaVersion: 2, comics: 'comics' in value ? value.comics : [] } : value;
  try { return validateLab(migrated); } catch (e) {
    if (e instanceof Error && !('issues' in e)) throw e;
    throw new Error('Saved Comic Lab data is incomplete or invalid. The original has not been replaced; export it before recovery.');
  }
}
export function loadLab(storage: StorageLike): LoadResult {
  let raw: string | null = null;
  try {
    raw = storage.getItem(STORAGE_KEY);
    return { data: raw === null ? newLab() : parseLab(raw), error: null, recoveryRaw: raw };
  } catch (e) { return { data: newLab(), error: e instanceof Error ? e.message : 'Browser storage is unavailable. Your work has not been saved.', recoveryRaw: raw }; }
}
export function saveLab(storage: StorageLike, data: LabData, expectedRevision: number): LabData {
  const raw = storage.getItem(STORAGE_KEY);
  const storedRevision = raw === null ? 0 : parseLab(raw).revision;
  if (storedRevision !== expectedRevision) throw new Error('This universe changed in another tab. Export any unsaved work, then reload the latest saved version before editing.');
  const validated = validateLab({ ...data, revision: expectedRevision + 1 });
  try { storage.setItem(STORAGE_KEY, JSON.stringify(validated)); } catch {
    throw new Error('This change could not be saved: browser storage is full or unavailable. Keep this page open and export your work. The previous saved universe is unchanged.');
  }
  return validated;
}
export function upsertItem<T extends { id: string }>(items: T[], item: T): T[] {
  return items.some(i => i.id === item.id) ? items.map(i => i.id === item.id ? item : i) : [...items, item];
}
export function putCharacter(data: LabData, character: Character, reason = 'Edited character'): LabData {
  const previous = data.characters.find(c => c.id === character.id);
  if (previous && previous.dossier.identity === identityText(previous) && character.dossier.identity === previous.dossier.identity) {
    character = { ...character, dossier: { ...character.dossier, identity: identityText(character) } };
  }
  const time = now();
  const { history: _history, ...core } = { ...character, createdAt: previous?.createdAt || character.createdAt, updatedAt: time };
  const snapshot: CharacterSnapshot = core;
  const saved: Character = { ...snapshot, history: [...(previous?.history || []), { id: uid('revision'), createdAt: time, reason, snapshot }] };
  return { ...data, characters: upsertItem(data.characters, saved) };
}
export function restoreCharacter(data: LabData, characterId: string, revisionId: string): LabData {
  const character = data.characters.find(c => c.id === characterId);
  const revision = character?.history.find(r => r.id === revisionId);
  if (!character || !revision) throw new Error('The character or revision no longer exists.');
  return putCharacter(data, { ...revision.snapshot, history: character.history }, `Restored version from ${revision.createdAt}`);
}
export function removeCharacter(data: LabData, characterId: string): LabData {
  const time = now();
  return { ...data,
    characters: data.characters.filter(c => c.id !== characterId),
    teams: data.teams.map(t => {
      if (!t.members.some(m => m.characterId === characterId)) return t;
      const members = t.members.filter(m => m.characterId !== characterId);
      return { ...t, members, leaderId: t.leaderId === characterId ? (members[0]?.characterId || '') : t.leaderId, updatedAt: time };
    }),
    universe: { ...data.universe, updatedAt: time, relationships: data.universe.relationships.filter(r => r.fromId !== characterId && r.toId !== characterId) },
    stories: data.stories.map(s => ({ ...s, characterIds: s.characterIds.filter(id => id !== characterId) })),
    // Names, cast snapshots and prose remain readable historical records, not dangling live lookups.
    matchups: data.matchups.map(m => ({ ...m, characterIds: m.characterIds.filter(id => id !== characterId) })),
  };
}
export function removeTeam(data: LabData, teamId: string): LabData {
  return { ...data, teams: data.teams.filter(t => t.id !== teamId), stories: data.stories.map(s => ({ ...s, teamIds: s.teamIds.filter(id => id !== teamId) })) };
}
export function download(content: string, filename: string, mime = 'text/plain'): void {
  const url = URL.createObjectURL(new Blob([content], { type: mime }));
  const a = document.createElement('a');
  a.href = url; a.download = filename; document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
