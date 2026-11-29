import { z } from 'zod';
import { comicBookSchema, type ComicBook } from './comic-models';

export const CATEGORIES = ['Monster', 'Hero', 'Villain', 'Antihero', 'Supernatural Being', 'Mysterious Creature', 'Something Else'] as const;
export const STORY_TYPES = ['Origin story', 'Adventure', 'Mystery', 'Comedy', 'Horror', 'Drama', 'Rivalry', 'Friendship', 'Redemption', 'Crossover', 'Alternate reality', 'Sequel'] as const;
export const SCENARIOS = ['Epic showdown', 'Battle of wits', 'Unexpected alliance', 'Rivalry', 'Friendly competition', 'Survival challenge', 'Dramatic encounter', 'Complete chaos'] as const;
export const DOSSIER_SECTIONS = {
  identity: 'Identity', origin: 'Origin story', backstory: 'Backstory', personality: 'Personality',
  powers: 'Powers & abilities', strengths: 'Strengths', weaknesses: 'Weaknesses', secrets: 'Secrets',
  relationships: 'Potential relationships', reputation: 'Reputation', profile: 'Power & weirdness profile', development: 'Character development',
} as const;
export type DossierSection = keyof typeof DOSSIER_SECTIONS;
const text = z.string().max(40_000);
const short = z.string().max(4_000);
const id = z.string().min(1).max(150);
const stamp = z.string().datetime();
const base = { id, createdAt: stamp, updatedAt: stamp };
export const characterInputSchema = z.object({
  name: short, category: short.min(1), concept: short.min(3), species: short, personality: short,
  appearance: short, home: short, abilities: short, habits: short, motivation: short, fear: short, alignment: short,
});
export type CharacterInput = z.infer<typeof characterInputSchema>;
export const emptyInput = (): CharacterInput => ({ name: '', category: 'Monster', concept: '', species: '', personality: '', appearance: '', home: '', abilities: '', habits: '', motivation: '', fear: '', alignment: '' });
export const dossierSchema = z.object({
  identity: text, origin: text, backstory: text, personality: text, powers: text, strengths: text,
  weaknesses: text, secrets: text, relationships: text, reputation: text, profile: text, development: text,
});
export type CharacterDossier = z.infer<typeof dossierSchema>;
export interface CharacterPower { name: string; effect: string; mechanism: string; limitation: string; use: string; sideEffect: string }
const coreCharacterSchema = z.object({
  ...base, name: short.min(1), category: short.min(1), alias: short, species: short, age: short, home: short,
  alignment: short, quote: short, appearance: short, input: characterInputSchema, dossier: dossierSchema,
  favorite: z.boolean(), generation: z.number().int().nonnegative(),
});
const revisionSchema = z.object({ id, createdAt: stamp, reason: short, snapshot: coreCharacterSchema });
export const characterSchema = coreCharacterSchema.extend({ history: z.array(revisionSchema) });
export type Character = z.infer<typeof characterSchema>;
export type CharacterSnapshot = z.infer<typeof coreCharacterSchema>;
export type CharacterRevision = z.infer<typeof revisionSchema>;
export const relationshipSchema = z.object({ ...base, fromId: id, toId: id, type: short.min(1), description: text });
export type CharacterRelationship = z.infer<typeof relationshipSchema>;
export const locationSchema = z.object({ ...base, name: short.min(1), kind: z.enum(['World', 'Dimension', 'Location']), description: text });
export type Location = z.infer<typeof locationSchema>;
export const teamMembershipSchema = z.object({ characterId: id, role: short });
export type TeamMembership = z.infer<typeof teamMembershipSchema>;
export const teamSchema = z.object({
  ...base, name: short.min(1), description: text, members: z.array(teamMembershipSchema), leaderId: z.string(),
  origin: text, objective: text, strengths: text, weaknesses: text, chemistry: text, conflicts: text,
});
export type Team = z.infer<typeof teamSchema>;
export type TeamInput = Pick<Team, 'name' | 'description' | 'members' | 'leaderId' | 'objective'>;
export const castSchema = z.object({ id, name: short, category: short, concept: text, powers: text, weaknesses: text, personality: text, motivation: text, secret: text, home: short, origin: text.default(''), backstory: text.default(''), appearance: text.default('') });
export type CastMember = z.infer<typeof castSchema>;
export const chapterSchema = z.object({
  ...base, title: short.min(1), body: text.min(1), history: z.array(z.object({ id, createdAt: stamp, title: short, body: text })),
});
export type StoryChapter = z.infer<typeof chapterSchema>;
export const storySchema = z.object({
  ...base, title: short.min(1), type: short, tone: short, setting: short, length: z.enum(['Short', 'Medium', 'Long']),
  instructions: text, characterIds: z.array(id), teamIds: z.array(id), cast: z.array(castSchema),
  chapters: z.array(chapterSchema).min(1), continuity: text,
});
export type Story = z.infer<typeof storySchema>;
export type StoryInput = Pick<Story, 'title' | 'type' | 'tone' | 'setting' | 'length' | 'instructions' | 'characterIds' | 'teamIds'>;
export const MATCHUP_SECTIONS = ['setup', 'personalities', 'advantages', 'vulnerabilities', 'strategy', 'twist', 'turningPoint', 'conclusion', 'verdict'] as const;
export const matchupSchema = z.object({
  ...base, title: short, participantType: z.enum(['characters', 'teams']), leftId: id, rightId: id,
  leftName: short, rightName: short, scenario: short, environment: short, characterIds: z.array(id), cast: z.array(castSchema),
  report: z.object({ setup: text, personalities: text, advantages: text, vulnerabilities: text, strategy: text, twist: text, turningPoint: text, conclusion: text, verdict: text }),
});
export type Matchup = z.infer<typeof matchupSchema>;
export type MatchupInput = Pick<Matchup, 'participantType' | 'leftId' | 'rightId' | 'scenario' | 'environment'>;
export const universeSchema = z.object({
  ...base, name: short.min(1), description: text, locations: z.array(locationSchema), relationships: z.array(relationshipSchema),
  events: z.array(z.object({ ...base, title: short.min(1), description: text })),
});
export type Universe = z.infer<typeof universeSchema>;
export type SavedCreativeContent = Character | Team | Story | Matchup | ComicBook;
export const labSchema = z.object({
  schemaVersion: z.literal(2), revision: z.number().int().nonnegative(), characters: z.array(characterSchema),
  teams: z.array(teamSchema), stories: z.array(storySchema), matchups: z.array(matchupSchema), universe: universeSchema,
  comics: z.array(comicBookSchema),
});
export type LabData = z.infer<typeof labSchema>;
export const uid = (prefix = 'item') => `${prefix}-${globalThis.crypto.randomUUID()}`;
export const now = () => new Date().toISOString();
export function newLab(): LabData {
  const time = now();
  return { schemaVersion: 2, revision: 0, characters: [], teams: [], stories: [], matchups: [], comics: [],
    universe: { id: uid('universe'), createdAt: time, updatedAt: time, name: 'My extraordinary universe', description: '', locations: [], relationships: [], events: [] } };
}
