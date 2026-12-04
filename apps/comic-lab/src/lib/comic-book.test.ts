import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { ART_STYLES, emptyComicInput, validateComic, type ComicBook } from './comic-models';
import { createComic, comicFromStory, continueComic, revisePanel, regeneratePanel, changeArtStyle, splitBubbleText, getPageAt, setReadingPosition } from './comic-engine';
import { emptyInput, newLab } from './models';
import { generateCharacter } from './character-engine';
import { generateStory } from './story-engine';
import { loadLab, parseLab, putCharacter, removeCharacter, saveLab, STORAGE_KEY, validateLab, type StorageLike } from './storage';
import { comicHtmlDocument } from './comic-export';
import { initialComicCastSelection, selectedComicCastIds } from './comic-selection';

const input = () => ({ ...emptyComicInput(), title: 'The Midnight Jar', concept: 'Two friends must return a lost dream jar before sunrise.', setting: 'The city archive' });
const book = () => createComic(input(), [], [], [], 7);
const panelOf = (b: ComicBook) => b.pages[0]!.panels[1]!;
class MemoryStorage implements StorageLike {
  values = new Map<string, string>();
  fail = false;
  getItem(key: string) { return this.values.get(key) ?? null; }
  setItem(key: string, value: string) { if (this.fail) throw new Error('Quota'); this.values.set(key, value); }
}

describe('Structured local comic books', () => {
  it('recaps the last story panel rather than leaking internal edit-history labels into new pages', () => {
    const original = book();
    const revised = revisePanel(original, original.pages[0]!.panels[0]!.id, { scene: 'A silver jar sits on the archive desk.' });
    assert.match(revised.continuity.events.at(-1)!, /Revised scene/);
    const continued = continueComic(revised);
    const recap = continued.pages[original.pages.length]!.panels[0]!.narration;
    assert.ok(recap.startsWith('Previously:'));
    assert.ok(!recap.includes('Revised scene:'));
    assert.deepEqual(continued.pages.slice(0, original.pages.length), revised.pages);
  });
  it('creates a complete book directly from a concept with an original starter cast', () => {
    const b = book();
    assert.equal(b.pages.length, 4);
    assert.equal(b.cast.length, 2);
    assert.equal(b.cover.scene.actors.length, 2);
    assert.equal(b.source, null);
    assert.equal(b.readingPosition, 0);
    assert.equal(validateComic(b).title, input().title);
    const ids = [b.cover.scene.id, ...b.pages.flatMap(p => p.panels.map(p => p.id))];
    assert.equal(new Set(ids).size, ids.length);
    assert.ok(b.pages.every((p, i) => p.order === i + 1 && p.panels.every((p, n) => p.order === n + 1)));
    assert.ok(b.pages.every(p => p.panels.every(p => p.narration && p.scene && p.composition && p.continuity.length && p.artStatus === 'ready')));
    assert.ok(b.pages.some(p => p.panels.some(p => p.dialogue.some(d => d.kind === 'thought'))));
    assert.ok(b.pages.some(p => p.panels.some(p => p.dialogue.some(d => d.kind === 'shout'))));
  });
  it('supports every layout and art style with a valid bounded page count', () => {
    const layouts = new Set<string>();
    for (const style of ART_STYLES) {
      const b = createComic({ ...input(), artStyle: style.id, pageCount: 8 }, [], [], [], 7);
      assert.equal(b.artStyle, style.id);
      b.pages.forEach(p => layouts.add(p.layout));
      assert.equal(validateComic(b).pages.length, 8);
    }
    assert.deepEqual([...layouts].sort(), ['cinematic', 'dramatic', 'four', 'mixed', 'three', 'two']);
    assert.equal(createComic({ ...input(), pageCount: 2 }, [], []).pages.length, 2);
    assert.equal(createComic({ ...input(), pageCount: 12 }, [], []).pages.length, 12);
  });
  it('rejects incomplete concepts, titles, invalid styles, page counts and stale cast selections', () => {
    for (const patch of [{ title: '' }, { concept: ' ' }, { pageCount: 1 }, { pageCount: 13 }, { pageCount: 2.5 }, { artStyle: 'imaginary' }]) {
      assert.throws(() => createComic({ ...input(), ...patch } as ReturnType<typeof input>, [], []));
    }
    assert.throws(() => createComic({ ...input(), starterCast: false }, [], []), /Choose a character/);
    assert.throws(() => createComic({ ...input(), characterIds: ['missing'] }, [], []), /no longer exists/);
    assert.throws(() => createComic({ ...input(), teamIds: ['missing'] }, [], []), /no longer exists/);
    assert.throws(() => createComic(input(), [], [], [], Infinity), /finite/);
    assert.equal(createComic(input(), [], [], [], 1.2).pages.length, 4);
  });
  it('keeps scene exchanges varied instead of repeating the same dialogue in every panel', () => {
    for (const page of book().pages) {
      const lines = page.panels.map(p => p.dialogue.map(d => d.text).join('|'));
      assert.equal(new Set(lines).size, lines.length);
    }
  });
  it('freezes established appearance, abilities, limitations and relationships into reusable references', () => {
    const c = generateCharacter({ ...emptyInput(), name: 'Nia', category: 'Hero', concept: 'A clockmaker who can hear forgotten hours', appearance: 'Long hair, a blue coat, red hair and round glasses', abilities: 'Borrow one minute', fear: 'losing a memory' }, 2);
    const other = generateCharacter({ ...emptyInput(), name: 'Lio', concept: 'A shy monster who keeps dream jars' }, 3);
    const time = new Date().toISOString();
    const rel = { id: 'rel-test', createdAt: time, updatedAt: time, fromId: c.id, toId: other.id, type: 'Former mentor', description: 'Nia taught Lio to label the jars.' };
    const b = createComic({ ...input(), characterIds: [c.id, other.id] }, [c, other], [], [rel]);
    const ref = b.cast.find(x => x.id === c.id)!;
    assert.equal(ref.costumeColor, '#386aa8');
    assert.equal(ref.hairColor, '#c54445');
    assert.equal(ref.hairStyle, 'long');
    assert.equal(ref.accessory, 'glasses');
    assert.equal(ref.powers, c.dossier.powers.slice(0, 4000));
    assert.equal(ref.weakness, c.dossier.weaknesses.slice(0, 4000));
    assert.match(ref.relationships.join(' '), /Former mentor.*Lio.*label the jars/);
    const continued = continueComic(b, 'Reveal the secret', 2);
    assert.deepEqual(continued.cast, b.cast);
    assert.deepEqual(continued.pages.slice(0, b.pages.length), b.pages);
  });
  it('includes selected team members, rejects overly large casts and never invents dangling live references', () => {
    const c = generateCharacter({ ...emptyInput(), concept: 'A shadow who guards old books' }, 2);
    const time = new Date().toISOString();
    const team = { id: 'team-test', createdAt: time, updatedAt: time, name: 'Keepers', description: '', members: [{ characterId: c.id, role: 'Keeper' }], leaderId: c.id, origin: '', objective: '', strengths: '', weaknesses: '', chemistry: '', conflicts: '' };
    const b = createComic({ ...input(), characterIds: [c.id], teamIds: [team.id] }, [c], [team]);
    assert.equal(b.cast.length, 1);
    assert.deepEqual(b.teamNames, ['Keepers']);
    assert.match(b.cast[0]!.relationships.join(' '), /Keepers.*Keeper.*Leader/);
    assert.match(b.pages[0]!.panels[0]!.narration, /Keepers/);
    const large = Array.from({ length: 9 }, (_, n) => ({ ...c, id: `c-${n}` }));
    assert.throws(() => createComic({ ...input(), characterIds: large.map(c => c.id) }, large, []));
  });
  it('loads existing characters and complete teams from generator entry links without duplicating members', () => {
    const c = generateCharacter({ ...emptyInput(), concept: 'A librarian who collects lost dreams' }, 2);
    const d = generateCharacter({ ...emptyInput(), concept: 'A monster who guards the clock' }, 3);
    const time = new Date().toISOString();
    const t = { id: 'team-link', createdAt: time, updatedAt: time, name: 'Night Archive', description: '', members: [{ characterId: c.id, role: 'Keeper' }, { characterId: d.id, role: 'Guard' }], leaderId: c.id, origin: '', objective: 'Return the jar', strengths: '', weaknesses: '', chemistry: '', conflicts: '' };
    const selection = initialComicCastSelection(c.id, t.id, [c, d], [t]);
    assert.equal(selection.starterCast, false);
    assert.deepEqual(selectedComicCastIds(selection.characterIds, selection.teamIds, [t]), [c.id, d.id]);
    const b = createComic({ ...input(), ...selection }, [c, d], [t]);
    assert.equal(b.cast.length, 2);
    assert.match(b.cast[1]!.relationships.join(' '), /Guard.*Return the jar/);
    assert.deepEqual(initialComicCastSelection('deleted', 'missing', [], []), { characterIds: [], teamIds: [], starterCast: true });
    assert.deepEqual(initialComicCastSelection(null, t.id, [c, d], [t]).teamIds, [t.id]);
    const before = structuredClone(t);
    continueComic(b);
    assert.deepEqual(t, before);
  });
  it('adapts saved stories without altering chapters, history or historical cast facts', () => {
    const c = generateCharacter({ ...emptyInput(), name: 'Orrin', concept: 'A librarian who keeps a book of lost dreams' }, 3);
    const story = generateStory({ title: 'The Book', type: 'Mystery', tone: 'Eerie', setting: 'The Library', length: 'Short', instructions: 'Reveal a secret', characterIds: [c.id], teamIds: [] }, [c], [], [], 1);
    const original = structuredClone(story);
    const changed = { ...c, dossier: { ...c.dossier, powers: 'An unrelated later power' } };
    const b = comicFromStory(story, { artStyle: 'noir', pageCount: 3 }, [changed]);
    assert.deepEqual(story, original);
    assert.equal(b.source?.storyId, story.id);
    assert.deepEqual(b.source?.chapterIds, story.chapters.map(c => c.id));
    assert.match(b.source!.excerpt, /Orrin/);
    assert.equal(b.cast[0]!.powers, original.cast[0]!.powers.slice(0, 4000));
    assert.ok(b.pages.every(p => p.panels.every(p => p.background === 'library')));
  });
  it('keeps explicitly attributed source dialogue with its correct speaker', () => {
    const c = generateCharacter({ ...emptyInput(), name: 'Nia', concept: 'A librarian who protects dream jars' }, 2);
    const story = generateStory({ title: 'The Silver Jar', type: 'Mystery', tone: 'Eerie', setting: 'The Library', length: 'Short', instructions: '', characterIds: [c.id], teamIds: [] }, [c], []);
    story.chapters[0]!.body = 'The door opened.\n\nNia whispered, “Take only the silver jar.”\n\nNia checked the shelf. The corridor was quiet.';
    const b = comicFromStory(story, { artStyle: 'graphic', pageCount: 4 }, [c]);
    const line = b.pages.flatMap(p => p.panels.flatMap(p => p.dialogue)).find(d => d.text === 'Take only the silver jar.');
    assert.ok(line); assert.equal(line.characterId, c.id); assert.equal(line.kind, 'speech');
    assert.equal(story.chapters[0]!.body.includes('Nia whispered'), true);
  });
});

describe('Comic edits, reader navigation and continuity', () => {
  it('edits exactly one panel and preserves every other panel with a restorable history snapshot', () => {
    const b = book();
    const p = panelOf(b);
    const updated = revisePanel(b, p.id, { narration: 'The silver jar is a promise.', dialogue: [{ ...p.dialogue[0]!, text: 'We remember the promise.' }] });
    assert.deepEqual(b.pages[0]!.panels[1], p);
    const changed = panelOf(updated);
    assert.equal(changed.narration, 'The silver jar is a promise.');
    assert.deepEqual(changed.history[0]!.snapshot.dialogue, p.dialogue);
    for (const page of b.pages) for (const panel of page.panels) {
      if (panel.id !== p.id) assert.deepEqual(updated.pages.flatMap(p => p.panels).find(p => p.id === panel.id), panel);
    }
    assert.deepEqual(updated.cast, b.cast);
    assert.match(updated.continuity.events.at(-1)!, /silver jar/);
  });
  it('redraws one panel without losing authored dialogue/narration or changing the cast', () => {
    const b = book(); const p = panelOf(b);
    const edited = revisePanel(b, p.id, { narration: 'Keep this exact caption.', artStatus: 'fallback' });
    const redrawn = regeneratePanel(edited, p.id);
    const panel = panelOf(redrawn);
    assert.equal(panel.artStatus, 'ready'); assert.equal(panel.generation, 1);
    assert.notEqual(panel.camera, p.camera); assert.equal(panel.narration, 'Keep this exact caption.');
    assert.deepEqual(panel.dialogue, p.dialogue); assert.deepEqual(redrawn.cast, b.cast);
    assert.deepEqual(redrawn.pages[1], b.pages[1]);
    assert.equal(panel.history.length, 2);
  });
  it('changes global art direction without rewriting the narrative', () => {
    const b = book(); const noir = changeArtStyle(b, 'noir');
    assert.equal(noir.artStyle, 'noir'); assert.deepEqual(noir.pages, b.pages); assert.deepEqual(noir.cast, b.cast);
  });
  it('navigates cover/first/last page with validated boundaries and persists the reading position', () => {
    const b = book();
    assert.equal(getPageAt(b, 0), null);
    assert.equal(getPageAt(b, 1), b.pages[0]);
    assert.equal(getPageAt(b, b.pages.length), b.pages.at(-1));
    assert.equal(setReadingPosition(b, 2).readingPosition, 2);
    for (const n of [-1, b.pages.length + 1, 1.5, NaN]) {
      assert.throws(() => setReadingPosition(b, n));
    }
    assert.equal(b.readingPosition, 0);
  });
  it('continues from prior dialogue and edits while preserving earlier pages and character designs', () => {
    let b = book();
    const p = b.pages.at(-1)!.panels.at(-1)!;
    b = revisePanel(b, p.id, { dialogue: [{ ...p.dialogue[0]!, text: 'Tomorrow, we will open the silver door.' }] });
    const next = continueComic(b, 'Reveal a secret about the archive', 3);
    assert.equal(next.pages.length, 7); assert.equal(next.continuity.arc, 2);
    assert.deepEqual(next.pages.slice(0, 4), b.pages);
    assert.deepEqual(next.cast, b.cast); assert.equal(next.cover.scene.id, b.cover.scene.id);
    assert.match(next.pages[4]!.panels[0]!.dialogue[0]!.text, /silver door/);
    assert.ok(next.pages.slice(4).every(p => p.panels.every(p => p.setting === b.setting)));
    assert.throws(() => continueComic(b, '', 1));
    let full = b; for (let n = 0; n < 4; n++) full = continueComic(full, '', 12);
    full = continueComic(full, '', 8);
    assert.equal(full.pages.length, 60);
    assert.throws(() => continueComic(full), /sixty-page/);
  });
  it('splits long balloons without tiny text or lost words, including long unbroken input', () => {
    const text = Array.from({ length: 100 }, (_, n) => `word${n}`).join(' ');
    const chunks = splitBubbleText(text);
    assert.equal(chunks.join(' '), text);
    assert.ok(chunks.every(c => c.length <= 160));
    assert.equal(splitBubbleText('X'.repeat(501)).join(''), 'X'.repeat(501));
    assert.deepEqual(splitBubbleText('  '), []);
    assert.throws(() => splitBubbleText(text, 0));
  });
  it('rejects invalid panel order, speakers, absent actors, page positions and mismatched layouts', () => {
    const corruptions = [
      (b: ComicBook) => { b.pages[0]!.order = 5; },
      (b: ComicBook) => { b.pages[0]!.panels[0]!.order = 5; },
      (b: ComicBook) => { b.pages[0]!.panels[0]!.dialogue[0]!.characterId = 'unknown'; },
      (b: ComicBook) => { b.pages[0]!.panels[0]!.actors = []; },
      (b: ComicBook) => { b.pages[0]!.layout = 'two'; },
      (b: ComicBook) => { b.readingPosition = 999; },
      (b: ComicBook) => { b.pages[1]!.id = b.pages[0]!.id; },
    ];
    for (const corrupt of corruptions) { const b = book(); corrupt(b); assert.throws(() => validateComic(b)); }
    const b = book(); const panel = panelOf(b);
    assert.throws(() => revisePanel(b, panel.id, { dialogue: [{ ...panel.dialogue[0]!, characterId: 'missing' }] }));
    assert.throws(() => revisePanel(b, 'missing', {}));
    assert.throws(() => regeneratePanel(b, 'missing'));
  });
});

describe('Safe comic persistence and sharing', () => {
  it('upgrades v1 universes without changing original saved JSON until an explicit successful save', () => {
    const current = newLab();
    const { comics: _comics, ...old } = current;
    const raw = JSON.stringify({ ...old, schemaVersion: 1 });
    const store = new MemoryStorage(); store.setItem(STORAGE_KEY, raw);
    const loaded = loadLab(store);
    assert.equal(loaded.error, null); assert.equal(loaded.data.schemaVersion, 2); assert.deepEqual(loaded.data.comics, []);
    assert.equal(store.getItem(STORAGE_KEY), raw);
    assert.equal(loaded.data.universe.id, old.universe.id);
    const saved = saveLab(store, { ...loaded.data, comics: [book()] }, 0);
    assert.equal(saved.revision, 1); assert.equal(parseLab(store.getItem(STORAGE_KEY)!).comics.length, 1);
  });
  it('saves and reopens the full book, panel history, reading position and an independent source snapshot', () => {
    const store = new MemoryStorage(); const b = book();
    const edited = setReadingPosition(revisePanel(b, panelOf(b).id, { narration: 'Preserve me.' }), 3);
    const data = saveLab(store, { ...newLab(), comics: [edited] }, 0);
    assert.deepEqual(loadLab(store).data, data);
    assert.equal(loadLab(store).data.comics[0]!.readingPosition, 3);
    assert.equal(panelOf(loadLab(store).data.comics[0]!).history.length, 1);
  });
  it('keeps comics readable after removing an original character or source story', () => {
    const c = generateCharacter({ ...emptyInput(), concept: 'A dream keeper with a silver jar' }, 3);
    const b = createComic({ ...input(), characterIds: [c.id] }, [c], []);
    let data = putCharacter(newLab(), c); data.comics = [b];
    const next = removeCharacter(data, c.id);
    assert.deepEqual(next.comics, [b]); assert.equal(validateLab(next).characters.length, 0);
  });
  it('does not overwrite comics when storage is full or another tab saved first', () => {
    const store = new MemoryStorage();
    const first = saveLab(store, { ...newLab(), comics: [book()] }, 0);
    const raw = store.getItem(STORAGE_KEY);
    store.fail = true; assert.throws(() => saveLab(store, { ...first, comics: [] }, 1), /full or unavailable/);
    assert.equal(store.getItem(STORAGE_KEY), raw);
    store.fail = false; assert.throws(() => saveLab(store, { ...first, comics: [] }, 0), /another tab/);
    assert.equal(store.getItem(STORAGE_KEY), raw);
  });
  it('protects malformed/future saved books rather than silently dropping the comic collection', () => {
    const store = new MemoryStorage(); const data = { ...newLab(), comics: [book()] };
    data.comics[0]!.pages[0]!.panels[0]!.dialogue[0]!.characterId = 'missing';
    const raw = JSON.stringify(data); store.setItem(STORAGE_KEY, raw);
    assert.ok(loadLab(store).error); assert.equal(loadLab(store).recoveryRaw, raw);
    assert.equal(store.getItem(STORAGE_KEY), raw);
    store.setItem(STORAGE_KEY, JSON.stringify({ ...newLab(), schemaVersion: 99 }));
    assert.ok(loadLab(store).error);
  });
  it('builds an offline HTML shell with escaped title, embedded styles and a restrictive no-script policy', () => {
    const html = comicHtmlDocument('</title><script>alert(1)</script>', '<main>Escaped React content</main>', '.comic-page{border:2px solid black}');
    assert.ok(html.startsWith('<!doctype html>'));
    assert.ok(html.includes('&lt;/title&gt;&lt;script&gt;'));
    assert.ok(html.includes('default-src \'none\''));
    assert.ok(html.includes('.comic-page{border:2px solid black}'));
    assert.ok(!html.includes('<script>'));
    assert.ok(!html.includes('https://'));
  });
});
