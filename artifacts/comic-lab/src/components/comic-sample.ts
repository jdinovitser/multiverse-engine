import type { ComicBook, ComicCharacter, ComicPanel, ArtStyle } from '../lib/comic-models';

/* A hand-written example used for style previews and the landing page. Never saved. */
const t = '2025-01-01T00:00:00.000Z';
const cast: ComicCharacter[] = [
  { id: 'sample-marrow', sourceId: '', name: 'Marrowind', category: 'Monster', appearance: 'Tall, moss-green, curled horns, a patched violet scarf.', silhouette: 'monster', skinColor: '#7fb069', hairColor: '#3b2a4a', costumeColor: '#6b4fa0', accentColor: '#f2a541', hairStyle: 'bald', accessory: 'scarf', personality: 'Gentle and fussy', powers: 'Bottles dreams', weakness: 'Loud alarms', motivation: 'Return every lost dream', relationships: [] },
  { id: 'sample-edith', sourceId: '', name: 'Edith Quillfast', category: 'Supernatural Being', appearance: 'Silver wavy hair, round glasses, ink-blue coat.', silhouette: 'human', skinColor: '#e0b48f', hairColor: '#cfd3dc', costumeColor: '#2f4f8a', accentColor: '#e8542a', hairStyle: 'wavy', accessory: 'glasses', personality: 'Precise', powers: 'Shelves minutes', weakness: 'Cannot lie', motivation: 'Keep time tidy', relationships: [] },
];
const panel = (id: string, order: number, p: Partial<ComicPanel>): ComicPanel => ({
  id, order, scene: 'Marrowind and Edith meet among the shelves.', composition: '', setting: 'The Night Library', background: 'library', camera: 'wide', prop: 'jar',
  actors: [{ characterId: 'sample-marrow', expression: 'worried', action: 'reach' }, { characterId: 'sample-edith', expression: 'determined', action: 'point' }],
  dialogue: [], narration: '', soundEffect: '', continuity: [], artStatus: 'ready', generation: 0, history: [], ...p,
});
export const samplePanels: ComicPanel[] = [
  panel('sample-p1', 1, { narration: 'Midnight. The Night Library hums with misplaced dreams.', dialogue: [{ id: 'd1', characterId: 'sample-marrow', kind: 'speech', text: 'This jar is labelled Tuesday. It smells like Thursday.' }] }),
  panel('sample-p2', 2, { camera: 'close-up', actors: [{ characterId: 'sample-edith', expression: 'surprised', action: 'stand' }], prop: 'clock', dialogue: [{ id: 'd2', characterId: 'sample-edith', kind: 'thought', text: 'Someone has been borrowing minutes again.' }] }),
  panel('sample-p3', 3, { background: 'space', camera: 'low-angle', prop: 'portal', soundEffect: 'Fwoom', actors: [{ characterId: 'sample-marrow', expression: 'surprised', action: 'run' }, { characterId: 'sample-edith', expression: 'determined', action: 'guard' }], dialogue: [{ id: 'd3', characterId: 'sample-edith', kind: 'shout', text: 'Hold the shelf! It is opening!' }] }),
];
export function sampleBook(artStyle: ArtStyle = 'classic'): ComicBook {
  const pages: ComicBook['pages'] = [
    { id: 'sample-page-1', order: 1, title: 'The Tuesday Jar', layout: 'dramatic', panels: samplePanels },
    { id: 'sample-page-2', order: 2, title: 'Out of Order', layout: 'two', panels: samplePanels.slice(0, 2).map((p, i) => ({ ...p, id: `${p.id}-page2`, order: i + 1 })) },
  ];
  return {
    id: 'sample', createdAt: t, updatedAt: t, title: 'The Dream Librarians', concept: '', genre: 'Adventure', tone: 'Hopeful', setting: 'The Night Library', direction: '',
    artStyle, issue: 1, teamNames: [], cast, pages, source: null, readingPosition: 0,
    cover: { tagline: 'Every lost dream gets filed. Eventually.', caption: 'A Comic Lab example', scene: panel('sample-cover', 1, { camera: 'wide', actors: [{ characterId: 'sample-marrow', expression: 'happy', action: 'reach' }, { characterId: 'sample-edith', expression: 'determined', action: 'point' }] }) },
    continuity: { location: '', objects: [], events: [], relationships: [], previousDialogue: [], arc: 1 },
  };
}
