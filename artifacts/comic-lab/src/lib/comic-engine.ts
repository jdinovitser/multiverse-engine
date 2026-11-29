import { now, uid, type Character, type CharacterRelationship, type Story, type Team } from './models';
import { castOf } from './story-engine';
import { characterReference, starterReferences } from './comic-cast';
import {
  CAMERAS, comicInputSchema, panelContentSchema, validateComic,
  type ArtStyle, type ComicBook, type ComicCharacter, type ComicDialogue,
  type ComicInput, type ComicPage, type ComicPanel, type PanelPatch,
} from './comic-models';
import { hash, motifFor } from './narrative-data';
import { selectedComicCastIds } from './comic-selection';
export { splitBubbleText } from './comic-text';

function brief(value: string, length = 170): string {
  const trimmed = value.replace(/\s+/g, ' ').trim();
  if (trimmed.length <= length) return trimmed;
  const cut = trimmed.slice(0, length - 1);
  return `${cut.slice(0, Math.max(cut.lastIndexOf(' '), Math.floor(length / 2)))}…`;
}
function finiteSeed(seed: number) {
  if (!Number.isFinite(seed)) throw new Error('Use a finite comic variation number.');
  return Math.trunc(seed);
}
function backgroundFor(setting: string): ComicPanel['background'] {
  if (/forest|wood|tree|garden|jungle/i.test(setting)) return 'forest';
  if (/librar|archive|book/i.test(setting)) return 'library';
  if (/lab|experiment|workshop/i.test(setting)) return 'laboratory';
  if (/space|starship|planet|moon|galaxy|orbit/i.test(setting)) return 'space';
  if (/castle|palace|kingdom|tower/i.test(setting)) return 'castle';
  if (/street|alley|market|road/i.test(setting)) return 'street';
  if (/city|town|rooftop|district/i.test(setting)) return 'city';
  return 'interior';
}
function propFor(value: string): ComicPanel['prop'] {
  if (/dream|jar|bottle/i.test(value)) return 'jar';
  if (/time|clock|minute|hour/i.test(value)) return 'clock';
  if (/book|librar|story|word|read/i.test(value)) return 'book';
  if (/key|lock/i.test(value)) return 'key';
  if (/crystal|gem|magic/i.test(value)) return 'crystal';
  if (/portal|dimension|gateway/i.test(value)) return 'portal';
  if (/map|travel|journey|lost/i.test(value)) return 'map';
  return 'none';
}
const OBJECT_NAMES = { none: 'the clue', jar: 'the dream jar', clock: 'the unusual clock', book: 'the missing book', key: 'the old key', crystal: 'the glowing crystal', portal: 'the unstable portal', map: 'the marked map' };
function sourceSentences(source: ComicBook['source']): string[] {
  if (!source) return [];
  return source.excerpt.split(/(?<=[.!?])\s+|\n+/).map(s => s.trim()).filter(Boolean);
}
function attributedDialogue(sentence: string, cast: ComicCharacter[]): ComicDialogue[] {
  const found: { index: number; line: ComicDialogue }[] = [];
  for (const actor of cast) {
    const name = actor.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    for (const pattern of [
      `${name}\\s+(said|asked|whispered|shouted|yelled|thought|wondered)[,:]?\\s*[“"]([^”"]+)[”"]`,
      `[“"]([^”"]+)[”"]\\s*[,;]?\\s*${name}\\s+(said|asked|whispered|shouted|yelled|thought|wondered)`,
    ]) {
      for (const match of sentence.matchAll(new RegExp(pattern, 'gi'))) {
        const quoteFirst = pattern.startsWith('[');
        const verb = match[quoteFirst ? 2 : 1]!;
        const text = match[quoteFirst ? 1 : 2]!;
        found.push({ index: match.index, line: {
          id: uid('bubble'), characterId: actor.id, text: text.slice(0, 4000),
          kind: /thought|wondered/i.test(verb) ? 'thought' : /shouted|yelled/i.test(verb) ? 'shout' : 'speech',
        } });
      }
    }
  }
  return found.sort((a, b) => a.index - b.index).map(f => f.line).slice(0, 20);
}
interface Outline { cast: ComicCharacter[]; setting: string; concept: string; genre: string; direction: string; tone: string; teamNames: string[] }
function makePages(outline: Outline, count: number, offset: number, arc: number, seed: number, source: ComicBook['source'], previous: string[], previousDialogue: string[] = []): ComicPage[] {
  const { cast, setting, concept, genre, direction, tone } = outline;
  const motif = motifFor(`${concept} ${cast.map(c => c.powers).join(' ')}`);
  const prop = propFor(`${concept} ${motif.object}`);
  const object = prop === 'none' ? brief(motif.object, 100) : OBJECT_NAMES[prop];
  const sentences = sourceSentences(source);
  const goal = /rescue|save|missing|lost|find/i.test(concept) ? 'bring what was lost back safely'
    : /steal|heist|thief|rob/i.test(concept) ? 'recover what was taken without becoming the next thief'
    : /friend|together|trust/i.test(concept) ? 'keep a promise when trust is hardest'
    : /mystery|secret|detect/i.test(`${genre} ${concept}`) ? 'follow the evidence rather than the easiest explanation'
    : 'finish the task without abandoning the people who depend on them';
  const quiet = /tender|quiet|gentle|friendship|drama/i.test(`${genre} ${tone}`);
  const eerie = /horror|eerie|dark|noir/i.test(`${genre} ${tone}`);
  const layoutCycle: ComicPage['layout'][] = ['four', 'three', 'two', 'mixed'];
  return Array.from({ length: count }, (_, pageIndex) => {
    const pagePhase = Math.round(pageIndex * 4 / (count - 1));
    const title = ['The arrival', 'Something does not add up', 'The cost of a shortcut', 'A different choice', 'What they bring home'][pagePhase]!;
    const layout: ComicPage['layout'] = pageIndex === 0 ? 'cinematic' : pageIndex === count - 1 ? 'dramatic' : layoutCycle[(pageIndex - 1 + arc - 1) % layoutCycle.length]!;
    const panelCount = { two: 2, three: 3, four: 4, cinematic: 3, dramatic: 3, mixed: 4 }[layout];
    const pageId = uid('page');
    const panels = Array.from({ length: panelCount }, (_, panelIndex): ComicPanel => {
      // Progress by panel, not just page: even a two-page issue gets a beginning,
      // discovery, real limitation, deliberate action and consequence.
      const phase = Math.min(4, Math.floor((pageIndex + panelIndex / panelCount) / count * 5));
      const number = pageIndex * 4 + panelIndex;
      const lead = cast[(pageIndex + panelIndex) % cast.length]!;
      const partner = cast[(pageIndex + panelIndex + 1) % cast.length]!;
      const actors = [lead, ...(lead.id !== partner.id ? [partner] : [])];
      const clueDialogue = /secret|reveal/i.test(direction) ? 'There is something I should have told you before we came here.'
        : /enemy|rival/i.test(direction) ? 'Our rival knew where we would look. We need another route.'
        : /ally|friend/i.test(direction) ? 'We cannot do this alone. Let us ask for help.'
        : `There is a detail we missed. Look at ${object}.`;
      const exchanges = phase === 0 ? [
        [`We came to ${goal}.`, 'Then we start by looking. Carefully.'],
        [`Wait. Why is ${object} here?`, 'Someone reached this place before us.'],
        [`Before we go further: ${brief(lead.weakness || 'I cannot do everything alone', 130)}`, 'Good. Now we know what our plan has to allow for.'],
        ['One question at a time. What can we actually verify?', 'That we are not turning back without trying.'],
      ] : phase === 1 ? [
        [clueDialogue, 'Then we check it together. No guessing.'],
        [`The answer is connected to ${object}.`, 'Connected is not the same as explained. Keep looking.'],
        ['If we rush, we may damage the one clue we have.', 'All right. Show me the detail you noticed.'],
        ['The question has changed.', 'Then our next step has to change with it.'],
      ] : phase === 2 ? [
        [`My limits still apply: ${brief(lead.weakness || 'I cannot do everything alone', 145)}`, 'Then we change the plan, not who we are.'],
        ['A quick fix is not a good fix if somebody else pays for it.', 'You are right. We stop here and think.'],
        ['I thought I could carry this alone.', 'You never promised to do it alone.'],
        ['We have not failed. We have found the part that needs both of us.', 'Now that sounds like a plan.'],
      ] : phase === 3 ? [
        [`Here is what I can actually offer: ${brief(lead.powers || 'careful observation', 135)}`, 'And I will handle the part you cannot.'],
        [`Stay close to ${object}. I will clear the way.`, 'I have it. Tell me when you are ready.'],
        ['Now! Keep the promise, not the shortcut!', 'I am right here.'],
        ['One careful step. Then another.', 'We are nearly there. Do not let go yet.'],
      ] : [
        ['We did not take the easy way. We kept our promise.', 'And nobody had to pretend their limits disappeared.'],
        [`Let us make sure ${object} is safe before we leave.`, 'This time, we finish the work properly.'],
        ['What happens after this?', eerie ? 'The light is back. But listen: something has changed.' : quiet ? 'We go home. We have a story to tell.' : 'Next time, we make the plan together.'],
        ['Another beginning?', 'When we are ready. Not before.'],
      ];
      const dialogueText = arc > 1 && pageIndex === 0 && panelIndex === 0 && previousDialogue.length
        ? [`Last time, we said: “${brief(previousDialogue.at(-1)!, 135)}”`, `And now we have to ${goal}.`]
        : exchanges[panelIndex % exchanges.length]!;
      const narration = phase === 0
        ? (panelIndex === 0 ? `${arc > 1 ? `Previously: ${brief(previous.at(-1) || 'Their earlier adventure brought them together.', 120)} ` : ''}${outline.teamNames.length ? `${brief(outline.teamNames.join(' and '), 160)} arrive at ` : ''}${setting}. ${brief(concept, 170)}`
          : `Their first task: ${goal}. ${brief(lead.motivation, 100)}`)
        : phase === 1 ? `The search leads them to ${object}. One small detail changes the question.`
        : phase === 2 ? 'A shortcut would solve one problem and break a promise. They stop before repeating that mistake.'
        : phase === 3 ? 'They divide the work according to what each can do, and leave room for an honest limitation.'
        : panelIndex === panelCount - 1 ? `For now, the promise is kept. ${eerie ? 'Beyond the light, a new question waits.' : 'The next chapter will begin with what they learned.'}` : `Back at ${setting}, they deal with the consequences rather than erase them.`;
      const expression: ComicPanel['actors'][number]['expression'] = phase === 2 ? 'worried' : phase === 4 ? (eerie ? 'surprised' : 'happy') : phase === 3 ? 'determined' : panelIndex === 1 ? 'surprised' : 'neutral';
      const action: ComicPanel['actors'][number]['action'] = phase === 0 ? (panelIndex === 0 ? 'walk' : 'point') : phase === 2 ? 'guard' : phase === 3 ? (quiet ? 'reach' : 'run') : phase === 4 ? 'stand' : 'reach';
      const scene = `${lead.name} ${action === 'run' ? 'moves into action' : action === 'guard' ? 'pauses protectively' : action === 'reach' ? `reaches toward ${object}` : action === 'point' ? `points out ${object}` : action === 'walk' ? 'enters the scene' : 'takes a relieved breath'}${actors.length > 1 ? ` beside ${partner.name}` : ''} at ${setting}. ${title}.`;
      const sourceIndex = Math.min(sentences.length - 1, Math.floor((pageIndex + panelIndex / panelCount) / count * sentences.length));
      const adapted = sentences[sourceIndex];
      // Only reuse a quotation as speech when its speaker is explicitly attributed.
      // Unattributed quotations stay in narration rather than being assigned to the wrong person.
      const quoted = adapted ? attributedDialogue(adapted, actors) : [];
      const dialogue: ComicDialogue[] = quoted.length ? quoted : actors.map((actor, i) => ({
        id: uid('bubble'), characterId: actor.id,
        kind: phase === 2 && panelIndex === 0 && i === 0 ? 'thought' : phase === 3 && !quiet && panelIndex === panelCount - 1 && i === 0 ? 'shout' : 'speech',
        text: dialogueText[i]!,
      }));
      return {
        id: uid('panel'), order: panelIndex + 1, scene, composition: `${CAMERAS[Math.abs(seed + number) % CAMERAS.length]} view; keep the characters recognizable and reserve a separate balloon area.`,
        setting, background: backgroundFor(setting), camera: panelIndex === 0 ? 'wide' : CAMERAS[Math.abs(seed + number) % CAMERAS.length]!, prop,
        actors: actors.map((actor, i) => ({ characterId: actor.id, expression: i ? (phase === 2 ? 'determined' : expression) : expression, action: i && action === 'run' ? 'reach' : action })),
        dialogue, narration: quoted.length ? '' : adapted ? brief(adapted, 230) : narration,
        soundEffect: phase === 3 && panelIndex === panelCount - 1 && !quiet ? (prop === 'clock' ? 'TICK!' : prop === 'jar' ? 'CHIME!' : 'WHOOSH!') : '',
        continuity: [`Location remains ${setting}`, `Goal: ${goal}`, `Important object: ${object}`, `Arc ${arc}; beat ${phase + 1}: ${title}`, ...(direction ? [`Author direction: ${brief(direction, 300)}`] : [])],
        artStatus: 'ready', generation: 0, history: [],
      };
    });
    return { id: pageId, order: offset + pageIndex + 1, title, layout, panels };
  });
}
function assemble(input: ComicInput, cast: ComicCharacter[], relationships: string[], seed: number, source: ComicBook['source'] = null, teamNames: string[] = []): ComicBook {
  const time = now();
  const setting = input.setting.trim() || 'the lantern-lit city archive';
  const outline = { ...input, cast, setting, teamNames };
  const pages = makePages(outline, input.pageCount, 0, 1, seed, source, []);
  const first = pages[0]!.panels[0]!;
  const coverScene: ComicPanel = { ...structuredClone(first), id: uid('cover'), order: 1, camera: 'low-angle',
    scene: `${cast.map(c => c.name).join(' and ')} face the adventure at ${setting}. ${brief(input.concept, 240)}`,
    actors: cast.slice(0, 3).map(c => ({ characterId: c.id, expression: 'determined', action: 'stand' })),
    dialogue: [], narration: '', soundEffect: '', composition: 'Heroic ensemble cover; large silhouettes with the story object in the foreground.' };
  return validateComic({
    id: uid('comic'), createdAt: time, updatedAt: time, title: input.title, concept: input.concept, genre: input.genre,
    tone: input.tone, setting, direction: input.direction, artStyle: input.artStyle, issue: 1, teamNames, cast,
    cover: { tagline: input.tone ? `${/^[aeiou]/i.test(input.tone) ? 'An' : 'A'} ${input.tone.toLowerCase()} ${input.genre.toLowerCase()}` : `An original ${input.genre.toLowerCase()}`, caption: brief(input.concept, 145), scene: coverScene },
    pages, source, continuity: {
      location: setting, objects: [...new Set(pages.flatMap(p => p.panels.flatMap(p => p.continuity.filter(c => c.startsWith('Important object:')))))],
      events: pages.map(p => `Page ${p.order}: ${p.title}`), relationships,
      previousDialogue: pages.flatMap(p => p.panels.flatMap(p => p.dialogue.map(d => `${cast.find(c => c.id === d.characterId)!.name}: ${d.text}`))).slice(-200), arc: 1,
    }, readingPosition: 0,
  });
}
export function createComic(input: ComicInput, characters: Character[], teams: Team[], relationships: CharacterRelationship[] = [], seed = 1): ComicBook {
  const parsed = comicInputSchema.parse(input);
  seed = finiteSeed(seed);
  for (const teamId of parsed.teamIds) if (!teams.some(t => t.id === teamId)) throw new Error('A selected team no longer exists.');
  const ids = selectedComicCastIds(parsed.characterIds, parsed.teamIds, teams);
  if (ids.length > 8) throw new Error('Choose up to eight characters for one comic, including team members.');
  const selected = ids.map(id => characters.find(c => c.id === id));
  if (selected.some(c => !c)) throw new Error('A selected character no longer exists. Choose the cast again.');
  if (!selected.length && !parsed.starterCast) throw new Error('Choose a character or use the original starter cast.');
  const selectedTeams = teams.filter(t => parsed.teamIds.includes(t.id));
  const cast = selected.length ? (selected as Character[]).map(c => {
    const reference = characterReference(castOf(c), c, relationships, characters);
    const teamRoles = selectedTeams.filter(t => t.members.some(m => m.characterId === c.id)).map(t => {
      const role = t.members.find(m => m.characterId === c.id)!.role || 'Member';
      const leader = characters.find(other => other.id === t.leaderId)?.name || 'No leader';
      return `Team ${t.name} — ${c.name}: ${role}. Leader: ${leader}. Objective: ${t.objective}`.slice(0, 4000);
    });
    return { ...reference, relationships: [...reference.relationships, ...teamRoles] };
  }) : starterReferences(parsed.concept);
  return assemble(parsed, cast, cast.flatMap(c => c.relationships), seed, null, selectedTeams.map(t => t.name));
}
export function comicFromStory(story: Story, options: { artStyle: ArtStyle; pageCount: number }, characters: Character[], relationships: CharacterRelationship[] = [], seed = 1): ComicBook {
  if (!story.cast.length) throw new Error('This story has no cast snapshot to illustrate.');
  if (story.cast.length > 8) throw new Error('This story has more than eight characters. Create a comic with a selected smaller cast instead.');
  seed = finiteSeed(seed);
  const concept = story.instructions.trim() || brief(story.chapters[0]!.body, 1500);
  const input = comicInputSchema.parse({ ...options, title: story.title.slice(0, 200), concept, genre: story.type, tone: story.tone.slice(0, 200), setting: story.setting.slice(0, 1000), direction: story.instructions.slice(0, 4000), characterIds: [], teamIds: [], starterCast: false });
  const cast = story.cast.map(c => characterReference(c, characters.find(original => original.id === c.id), relationships, characters));
  return assemble(input, cast, cast.flatMap(c => c.relationships), seed, {
    storyId: story.id, chapterIds: story.chapters.map(c => c.id), excerpt: story.chapters.map(c => `${c.title}\n${c.body}`).join('\n\n').slice(0, 120000),
  });
}
export function getPageAt(book: ComicBook, position: number): ComicPage | null {
  if (!Number.isInteger(position) || position < 0 || position > book.pages.length) throw new Error('Choose a page inside this comic.');
  return position === 0 ? null : book.pages[position - 1]!;
}
export function setReadingPosition(book: ComicBook, position: number): ComicBook {
  getPageAt(book, position);
  return { ...book, readingPosition: position };
}
export function revisePanel(book: ComicBook, panelId: string, patch: PanelPatch): ComicBook {
  let found = false;
  const update = (panel: ComicPanel): ComicPanel => {
    if (panel.id !== panelId) return panel;
    found = true;
    const { history: _history, generation: _generation, ...snapshot } = panel;
    return { ...panel, ...patch, id: panel.id, order: panel.order, history: [...panel.history, { id: uid('panel-edit'), createdAt: now(), snapshot: panelContentSchema.parse(snapshot) }] };
  };
  const next = { ...book, updatedAt: now(), cover: { ...book.cover, scene: update(book.cover.scene) }, pages: book.pages.map(page => ({ ...page, panels: page.panels.map(update) })) };
  if (!found) throw new Error('That panel is no longer in this comic.');
  if (patch.dialogue || patch.narration || patch.scene) {
    next.continuity = { ...book.continuity,
      previousDialogue: next.pages.flatMap(p => p.panels.flatMap(p => p.dialogue.map(d => `${book.cast.find(c => c.id === d.characterId)?.name || 'Character'}: ${d.text}`))).slice(-200),
      events: [...book.continuity.events, `Revised scene: ${brief(patch.narration || patch.scene || patch.dialogue?.map(d => d.text).join(' ') || '', 400)}`].slice(-200),
    };
  }
  return validateComic(next);
}
export function regeneratePanel(book: ComicBook, panelId: string): ComicBook {
  const panel = [book.cover.scene, ...book.pages.flatMap(p => p.panels)].find(p => p.id === panelId);
  if (!panel) throw new Error('That panel is no longer in this comic.');
  const camera = CAMERAS[(CAMERAS.indexOf(panel.camera) + 1) % CAMERAS.length]!;
  const next = revisePanel(book, panelId, { camera, composition: `${camera} redraw of the same action, cast, setting and dialogue. Variation ${panel.generation + 1}.`, artStatus: 'ready' });
  const increment = (p: ComicPanel) => p.id === panelId ? { ...p, generation: panel.generation + 1 } : p;
  return { ...next, cover: { ...next.cover, scene: increment(next.cover.scene) }, pages: next.pages.map(p => ({ ...p, panels: p.panels.map(increment) })) };
}
export function changeArtStyle(book: ComicBook, style: ArtStyle): ComicBook {
  return validateComic({ ...book, artStyle: style, updatedAt: now() });
}
export function continueComic(book: ComicBook, direction = '', pageCount = 2): ComicBook {
  if (!Number.isInteger(pageCount) || pageCount < 2 || pageCount > 12) throw new Error('Continue with between two and twelve pages.');
  if (book.pages.length + pageCount > 60) throw new Error('This book is at its sixty-page limit. Export it and begin a new issue.');
  if (direction.length > 4000) throw new Error('Keep the next direction under 4000 characters.');
  const arc = book.continuity.arc + 1;
  // Recap the actual end of the book, not an audit entry from an earlier panel edit.
  const narrativeContext = book.pages.flatMap(p => p.panels.map(panel => panel.narration || panel.scene));
  const pages = makePages({ cast: book.cast, setting: book.continuity.location, concept: book.concept, genre: book.genre, tone: book.tone, direction: direction || book.direction, teamNames: book.teamNames || [] }, pageCount, book.pages.length, arc, hash(book.id + arc), null, narrativeContext, book.continuity.previousDialogue);
  return validateComic({
    ...book, updatedAt: now(), pages: [...book.pages, ...pages],
    continuity: { ...book.continuity, arc,
      events: [...book.continuity.events, ...pages.map(p => `Page ${p.order}: ${p.title}`)].slice(-200),
      previousDialogue: [...book.continuity.previousDialogue, ...pages.flatMap(p => p.panels.flatMap(p => p.dialogue.map(d => `${book.cast.find(c => c.id === d.characterId)!.name}: ${d.text}`)))].slice(-200),
    },
  });
}
