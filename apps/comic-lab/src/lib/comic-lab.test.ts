import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { emptyInput, newLab, DOSSIER_SECTIONS, SCENARIOS, STORY_TYPES, now, uid, type LabData } from './models';
import {
  generateCharacter, inspire, INSPIRATIONS, regenerateSection, makeWeirder, generateTeam, suggestConnection,
  generateMatchup, matchupToStory, generateStory, continueStory, editChapter, exportCharacter,
} from './engine';
import { loadLab, saveLab, STORAGE_KEY, validateLab, parseLab, putCharacter, restoreCharacter, removeCharacter, removeTeam, type StorageLike } from './storage';

class MemoryStore implements StorageLike {
  values = new Map<string, string>(); fail = false;
  getItem(key: string) { return this.values.get(key) ?? null; }
  setItem(key: string, value: string) { if (this.fail) throw new Error('Quota'); this.values.set(key, value); }
}
const make = (name = 'Morrow', concept = 'A monster who collects forgotten dreams') => generateCharacter({ ...emptyInput(), name, concept }, 27);
const a = make();
const b = generateCharacter({ ...emptyInput(), name: 'Vesper', category: 'Hero', concept: 'A librarian who controls time but must return each borrowed minute', abilities: 'Borrow seven minutes', fear: 'butterflies', home: 'The Clock Archive' }, 31);
const storyInput = { title: 'The Unreturned Dream', type: 'Mystery', tone: 'Mysterious', setting: 'The Clock Archive', length: 'Medium' as const, instructions: 'Reveal a secret from their past', characterIds: [a.id, b.id], teamIds: [] };
function populated() { return putCharacter(putCharacter(newLab(), a, 'Created'), b, 'Created'); }
function team() { return generateTeam({ name: 'The Night Archive', description: '', objective: 'Return what was borrowed', leaderId: a.id, members: [{ characterId: a.id, role: 'Keeper' }, { characterId: b.id, role: 'Timekeeper' }] }, [a, b]); }

describe('Comic Lab local character generation', () => {
  it('keeps supplied identity, all creative inputs and complete dossiers', () => {
    const input = { ...emptyInput(), name: 'Orrin', category: 'My own category', concept: 'A librarian who secretly controls time', species: 'Human', personality: 'patient but suspicious', appearance: 'a red coat', home: 'Bellweather', abilities: 'Borrow seven minutes', habits: 'counts teacups', motivation: 'protect an abandoned library', fear: 'butterflies', alignment: 'lawful kind' };
    const c = generateCharacter(input, 12);
    assert.equal(c.name, input.name); assert.deepEqual(c.input, input);
    assert.equal(c.home, input.home); assert.equal(c.category, input.category);
    for (const key of Object.keys(DOSSIER_SECTIONS) as (keyof typeof DOSSIER_SECTIONS)[]) assert.ok(c.dossier[key].length > 80, key);
    for (const fact of [input.concept, input.abilities, input.personality, input.fear, input.motivation, input.appearance, input.habits]) assert.ok(JSON.stringify(c.dossier).includes(fact), fact);
    assert.deepEqual(c.dossier, generateCharacter(input, 12).dossier);
  });
  it('provides varied, interactive inspirations with no external generator', () => {
    assert.ok(INSPIRATIONS.length >= 12);
    assert.ok(new Set(INSPIRATIONS.map(i => i.group)).size >= 8);
    const dossiers = INSPIRATIONS.map((_, i) => generateCharacter(inspire(i), i + 100).dossier);
    assert.equal(new Set(dossiers.map(d => d.origin)).size, INSPIRATIONS.length);
    assert.ok(dossiers.some(d => /dream/.test(d.origin)));
    assert.ok(dossiers.some(d => /clock/i.test(d.origin)));
  });
  it('rejects empty, short or oversized input', () => {
    for (const concept of ['', 'a', ' '.repeat(4), 'a'.repeat(4001)]) assert.throws(() => generateCharacter({ ...emptyInput(), concept }));
    assert.throws(() => inspire(Infinity), /valid inspiration/);
    assert.deepEqual(inspire(2.9), inspire(2));
  });
  it('regenerates only the requested section and keeps identity and other edits intact', () => {
    for (const key of Object.keys(DOSSIER_SECTIONS) as (keyof typeof DOSSIER_SECTIONS)[]) {
      const changed = regenerateSection(a, key, 113);
      assert.equal(changed.id, a.id); assert.equal(changed.name, a.name);
      assert.notEqual(changed.dossier[key], a.dossier[key], key);
      for (const other of Object.keys(DOSSIER_SECTIONS) as (keyof typeof DOSSIER_SECTIONS)[]) if (other !== key) assert.equal(changed.dossier[other], a.dossier[other]);
    }
  });
  it('adds a coherent weirdness cost without discarding the original gift', () => {
    const weird = makeWeirder(b, 17);
    assert.ok(weird.dossier.powers.startsWith(b.dossier.powers));
    assert.ok(weird.dossier.weaknesses.startsWith(b.dossier.weaknesses));
    assert.equal(weird.dossier.backstory, b.dossier.backstory);
    assert.equal(weird.id, b.id);
    assert.ok(exportCharacter(weird).includes('Borrow seven minutes'));
  });
});

describe('Comic Lab interconnected universe', () => {
  it('suggests a connection without changing either character', () => {
    const before = JSON.stringify([a, b]);
    const suggestion = suggestConnection(a, b);
    assert.ok(suggestion.description.includes(a.name) && suggestion.description.includes(b.name));
    assert.equal(JSON.stringify([a, b]), before);
    assert.throws(() => suggestConnection(a, a));
  });
  it('builds teams from actual personalities, roles, abilities and relationships', () => {
    const t = team();
    assert.equal(t.leaderId, a.id); assert.equal(t.members.length, 2);
    assert.match(t.chemistry, /Morrow/); assert.match(t.chemistry, /Vesper/);
    assert.ok(t.strengths.includes('Timekeeper')); assert.ok(t.weaknesses.includes('butterflies'));
    assert.ok(t.origin.includes(a.input.concept));
    assert.throws(() => generateTeam({ ...t, leaderId: 'missing' }, [a, b]));
    assert.throws(() => generateTeam({ ...t, members: [{ characterId: 'missing', role: '' }], leaderId: 'missing' }, [a, b]));
  });
  it('generates all nine report sections for each scenario and both participant types', () => {
    const t = team();
    const t2 = generateTeam({ name: 'The Other Hour', description: '', objective: '', leaderId: b.id, members: [{ characterId: b.id, role: 'Witness' }] }, [a, b]);
    for (const scenario of SCENARIOS) {
      const m = generateMatchup({ participantType: 'characters', leftId: a.id, rightId: b.id, scenario, environment: 'a butterfly conservatory' }, [a, b], []);
      assert.equal(Object.keys(m.report).length, 9);
      assert.ok(Object.values(m.report).every(p => p.length > 70));
      assert.ok(m.report.vulnerabilities.includes('butterflies'));
      assert.ok(m.report.advantages.includes('Morrow') && m.report.advantages.includes('Vesper'));
      assert.equal(m.cast.length, 2);
    }
    assert.equal(generateMatchup({ participantType: 'teams', leftId: t.id, rightId: t2.id, scenario: 'Battle of wits', environment: '' }, [a, b], [t, t2]).leftName, t.name);
    assert.throws(() => generateMatchup({ participantType: 'characters', leftId: a.id, rightId: a.id, scenario: 'Rivalry', environment: '' }, [a, b], []));
  });
  it('bases contextual advantage on facts, not a fixed first-side winner', () => {
    const m = generateMatchup({ participantType: 'characters', leftId: a.id, rightId: b.id, scenario: 'Epic showdown', environment: 'a butterfly conservatory' }, [a, b], []);
    const swapped = generateMatchup({ participantType: 'characters', leftId: b.id, rightId: a.id, scenario: 'Epic showdown', environment: 'a butterfly conservatory' }, [a, b], []);
    assert.ok(m.report.verdict.includes(a.name)); assert.ok(swapped.report.verdict.includes(a.name));
    const neutral = generateMatchup({ participantType: 'characters', leftId: a.id, rightId: b.id, scenario: 'Unexpected alliance', environment: '' }, [a, b], []);
    assert.match(neutral.report.verdict, /Shared advantage/);
  });
  it('writes every story type with preserved established abilities and optional teams', () => {
    const t = team();
    for (const type of STORY_TYPES) {
      const story = generateStory({ ...storyInput, type }, [a, b], []);
      assert.ok(story.chapters[0]!.body.includes('Borrow seven minutes'));
      assert.ok(story.chapters[0]!.body.includes('butterflies'));
      assert.ok(story.cast.some(c => c.id === b.id));
    }
    assert.equal(generateStory({ ...storyInput, characterIds: [], teamIds: [t.id] }, [a, b], [t]).cast.length, 2);
    assert.throws(() => generateStory({ ...storyInput, characterIds: [] }, [a, b], []));
  });
  it('honors requested length and keeps chapters and their edit history', () => {
    const short = generateStory({ ...storyInput, length: 'Short' }, [a, b], [], [], 42);
    const long = generateStory({ ...storyInput, length: 'Long' }, [a, b], [], [], 42);
    assert.ok(long.chapters[0]!.body.length > short.chapters[0]!.body.length + 1000);
    const continued = continueStory(long, 'Introduce a new enemy', 52);
    assert.equal(continued.chapters.length, 2);
    assert.deepEqual(continued.chapters[0], long.chapters[0]);
    assert.ok(continued.chapters[1]!.body.includes('new opponent'));
    assert.ok(continued.chapters[1]!.body.includes('Borrow seven minutes'));
    const edited = editChapter(continued, long.chapters[0]!.id, 'A corrected beginning', 'The correction is deliberate.');
    assert.equal(edited.chapters[0]!.history[0]!.body, long.chapters[0]!.body);
    assert.deepEqual(edited.chapters[1], continued.chapters[1]);
    assert.throws(() => editChapter(long, long.chapters[0]!.id, '', ''));
  });
  it('saves a matchup as a story that can actually be continued', () => {
    const matchup = generateMatchup({ participantType: 'characters', leftId: a.id, rightId: b.id, scenario: 'Battle of wits', environment: '' }, [a, b], []);
    const story = matchupToStory(matchup);
    assert.ok(story.chapters[0]!.body.includes(matchup.report.verdict));
    assert.equal(continueStory(story, 'They meet again', 28).chapters.length, 2);
  });
  it('carries a character’s newest weird complication into future stories', () => {
    const weird = makeWeirder(b, 18);
    const story = generateStory({ ...storyInput, characterIds: [weird.id] }, [weird], []);
    assert.ok(story.chapters[0]!.body.includes('polite moths'));
    assert.ok(story.chapters[0]!.body.includes('applause gives away their location'));
  });
  it('gives each story genre a distinct narrative direction', () => {
    const bodies = STORY_TYPES.map(type => generateStory({ ...storyInput, type }, [a, b], [], [], 100).chapters[0]!.body);
    assert.equal(new Set(bodies).size, STORY_TYPES.length);
  });
  it('uses authored backstory in teams and keeps it in story continuity snapshots', () => {
    const edited = { ...a, dossier: { ...a.dossier, backstory: 'Morrow once promised their sister Lark never to open the silver jar.' } };
    const story = generateStory({ ...storyInput, characterIds: [edited.id] }, [edited], []);
    assert.ok(story.chapters[0]!.body.includes('sister Lark'));
    assert.equal(story.cast[0]!.backstory, edited.dossier.backstory);
    assert.ok(continueStory(story, '', 5).chapters[1]!.body.includes('sister Lark'));
    assert.ok(generateTeam({ name: 'Keepers', description: '', objective: '', leaderId: edited.id, members: [{ characterId: edited.id, role: 'Keeper' }] }, [edited]).origin.includes('sister Lark'));
  });
});

describe('Comic Lab browser persistence and data safety', () => {
  it('saves, reloads, edits and restores immutable character history', () => {
    const storage = new MemoryStore();
    const blank = loadLab(storage).data;
    let data = saveLab(storage, putCharacter(blank, a, 'Created'), 0);
    data = saveLab(storage, putCharacter(data, { ...data.characters[0]!, dossier: { ...a.dossier, secrets: 'A secret I wrote myself.' }, favorite: true }), data.revision);
    const fresh = loadLab(storage);
    assert.equal(fresh.error, null); assert.ok(fresh.data.characters[0]!.favorite);
    assert.equal(fresh.data.characters[0]!.dossier.secrets, 'A secret I wrote myself.');
    assert.equal(fresh.data.characters[0]!.history.length, 2);
    const restored = restoreCharacter(fresh.data, a.id, fresh.data.characters[0]!.history[0]!.id);
    assert.equal(restored.characters[0]!.dossier.secrets, a.dossier.secrets);
    assert.equal(restored.characters[0]!.history.length, 3);
    assert.equal(data.characters[0]!.dossier.secrets, 'A secret I wrote myself.');
  });
  it('does not clobber stored data on invalid schema, corruption or newer formats', () => {
    for (const raw of ['{broken', '{"schemaVersion":2}', '{"schemaVersion":1}', '{"characters":[]}']) {
      const storage = new MemoryStore(); storage.setItem(STORAGE_KEY, raw);
      assert.ok(loadLab(storage).error); assert.equal(loadLab(storage).recoveryRaw, raw);
      assert.throws(() => saveLab(storage, newLab(), 0));
      assert.equal(storage.getItem(STORAGE_KEY), raw);
    }
  });
  it('keeps generated identity in sync with edits without overwriting authored identity prose', () => {
    const data = populated();
    const renamed = putCharacter(data, { ...a, name: 'Morrow Vale', quote: 'A new quote' });
    assert.ok(renamed.characters[0]!.dossier.identity.includes('Morrow Vale'));
    assert.ok(renamed.characters[0]!.dossier.identity.includes('A new quote'));
    const authored = putCharacter(data, { ...a, dossier: { ...a.dossier, identity: 'This identity is my own writing.' } });
    const edited = putCharacter(authored, { ...authored.characters[0]!, name: 'A new name' });
    assert.equal(edited.characters[0]!.dossier.identity, 'This identity is my own writing.');
  });
  it('rejects stale-tab writes and quota errors without erasing the last good save', () => {
    const storage = new MemoryStore();
    const saved = saveLab(storage, populated(), 0);
    const raw = storage.getItem(STORAGE_KEY);
    assert.throws(() => saveLab(storage, newLab(), 0), /another tab/);
    storage.fail = true;
    assert.throws(() => saveLab(storage, putCharacter(saved, make('New person')), saved.revision), /could not be saved/);
    assert.equal(storage.getItem(STORAGE_KEY), raw);
  });
  it('safely unlinks character and team deletion while preserving story and matchup text', () => {
    const t = team(); const data = populated();
    const time = now();
    const relation = { id: uid(), createdAt: time, updatedAt: time, fromId: a.id, toId: b.id, type: 'Friend', description: 'Met at the archive.' };
    const matchup = generateMatchup({ participantType: 'teams', leftId: t.id, rightId: 'other-team', scenario: 'Rivalry', environment: '' }, [a, b], [t, { ...t, id: 'other-team', name: 'Other Team' }]);
    const story = generateStory({ ...storyInput, teamIds: [t.id] }, [a, b], [t]);
    const connected: LabData = { ...data, teams: [t], matchups: [matchup], stories: [story], universe: { ...data.universe, relationships: [relation] } };
    const removed = validateLab(removeCharacter(connected, a.id));
    assert.equal(removed.universe.relationships.length, 0); assert.equal(removed.teams[0]!.members.length, 1);
    assert.equal(removed.teams[0]!.leaderId, b.id);
    assert.equal(removed.stories[0]!.chapters[0]!.body, story.chapters[0]!.body);
    assert.equal(removed.matchups[0]!.report.setup, matchup.report.setup);
    assert.ok(removed.stories[0]!.cast.some(c => c.id === a.id));
    assert.equal(validateLab(removeTeam(removed, t.id)).stories[0]!.teamIds.length, 0);
    assert.equal(connected.characters.length, 2);
  });
  it('rejects invalid references and duplicate records and never touches other apps', () => {
    const storage = new MemoryStore(); storage.setItem('multiverse-projects', 'original app data');
    const data = populated();
    assert.throws(() => validateLab({ ...data, characters: [a, a] }), /Duplicate/);
    assert.throws(() => validateLab({ ...data, teams: [{ ...team(), leaderId: 'missing' }] }), /leader/);
    saveLab(storage, data, 0);
    assert.equal(storage.getItem('multiverse-projects'), 'original app data');
    assert.deepEqual(parseLab(storage.getItem(STORAGE_KEY)!).characters.map(c => c.id), data.characters.map(c => c.id));
  });
});
