import { z } from 'zod';

const id = z.string().min(1).max(150);
const short = z.string().max(4000);
const color = z.string().regex(/^#[0-9a-f]{6}$/i);
export const ART_STYLES = [
  { id: 'classic', name: 'Classic superhero', description: 'Bold inks, primary colors and halftone energy.' },
  { id: 'graphic', name: 'Graphic novel', description: 'Muted cinematic color and expressive shadows.' },
  { id: 'whimsy', name: 'Whimsical storybook', description: 'Soft pastels, rounded shapes and paper texture.' },
  { id: 'cartoon', name: 'Cartoon adventure', description: 'Bright color, playful faces and punchy outlines.' },
  { id: 'manga', name: 'Manga-inspired ink', description: 'Black-and-white ink, screentones and speed lines.' },
  { id: 'noir', name: 'Midnight noir', description: 'Deep monochrome shadows and stark spotlights.' },
  { id: 'fantasy', name: 'Fantasy illustration', description: 'Jewel tones, glowing details and ornamental frames.' },
  { id: 'scifi', name: 'Neon science fiction', description: 'Electric colors, luminous outlines and futuristic scenery.' },
] as const;
export const artStyleSchema = z.enum(['classic', 'graphic', 'whimsy', 'cartoon', 'manga', 'noir', 'fantasy', 'scifi']);
export type ArtStyle = z.infer<typeof artStyleSchema>;
export const EXPRESSIONS = ['neutral', 'happy', 'worried', 'angry', 'surprised', 'determined'] as const;
export const ACTIONS = ['stand', 'walk', 'run', 'reach', 'point', 'guard'] as const;
export const BACKGROUNDS = ['city', 'forest', 'library', 'laboratory', 'space', 'castle', 'street', 'interior'] as const;
export const CAMERAS = ['wide', 'medium', 'close-up', 'low-angle'] as const;
export const PROPS = ['none', 'jar', 'book', 'clock', 'key', 'crystal', 'portal', 'map'] as const;
export const PAGE_LAYOUTS = ['two', 'three', 'four', 'cinematic', 'dramatic', 'mixed'] as const;
export const visualCharacterSchema = z.object({
  id, sourceId: z.string().max(150), name: short.min(1), category: short, appearance: short,
  silhouette: z.enum(['human', 'monster', 'spirit', 'robot']),
  skinColor: color, hairColor: color, costumeColor: color, accentColor: color,
  hairStyle: z.enum(['short', 'long', 'wavy', 'bald']),
  accessory: z.enum(['cape', 'hat', 'glasses', 'horns', 'scarf', 'none']),
  personality: short, powers: short, weakness: short, motivation: short, relationships: z.array(short),
});
export type ComicCharacter = z.infer<typeof visualCharacterSchema>;
export const dialogueSchema = z.object({
  id, characterId: id, kind: z.enum(['speech', 'thought', 'shout']), text: short.min(1),
});
export type ComicDialogue = z.infer<typeof dialogueSchema>;
export const actorSchema = z.object({
  characterId: id, expression: z.enum(EXPRESSIONS), action: z.enum(ACTIONS),
});
export const panelContentSchema = z.object({
  id, order: z.number().int().positive(), scene: short.min(1), composition: short,
  setting: short, background: z.enum(BACKGROUNDS), camera: z.enum(CAMERAS), prop: z.enum(PROPS),
  actors: z.array(actorSchema).max(3), dialogue: z.array(dialogueSchema).max(20),
  narration: short, soundEffect: z.string().max(40), continuity: z.array(short),
  artStatus: z.enum(['ready', 'fallback']).default('ready'),
});
export const comicPanelSchema = panelContentSchema.extend({
  generation: z.number().int().nonnegative(),
  history: z.array(z.object({ id, createdAt: z.string().datetime(), snapshot: panelContentSchema })),
});
export type ComicPanel = z.infer<typeof comicPanelSchema>;
export type PanelPatch = Partial<Pick<ComicPanel, 'scene' | 'composition' | 'setting' | 'background' | 'camera' | 'prop' | 'actors' | 'dialogue' | 'narration' | 'soundEffect' | 'artStatus'>>;
export const comicPageSchema = z.object({
  id, order: z.number().int().positive(), title: short, layout: z.enum(PAGE_LAYOUTS),
  panels: z.array(comicPanelSchema).min(2).max(4),
});
export type ComicPage = z.infer<typeof comicPageSchema>;
export const comicInputSchema = z.object({
  title: z.string().trim().min(1, 'Give your comic a title.').max(200),
  concept: z.string().trim().min(3, 'Describe your story in a few words.').max(4000),
  genre: z.string().min(1).max(100), tone: z.string().max(200),
  setting: z.string().max(1000), direction: z.string().max(4000),
  artStyle: artStyleSchema, pageCount: z.number().int().min(2).max(12),
  characterIds: z.array(id).max(8), teamIds: z.array(id),
  starterCast: z.boolean(),
});
export type ComicInput = z.infer<typeof comicInputSchema>;
export const comicBookSchema = z.object({
  id, createdAt: z.string().datetime(), updatedAt: z.string().datetime(),
  title: z.string().min(1).max(200), concept: short, genre: short, tone: short, setting: short, direction: short,
  artStyle: artStyleSchema, issue: z.number().int().positive(),
  teamNames: z.array(short).default([]),
  cast: z.array(visualCharacterSchema).min(1).max(8),
  cover: z.object({ tagline: short, caption: short, scene: comicPanelSchema }),
  pages: z.array(comicPageSchema).min(2).max(60),
  source: z.object({ storyId: id, chapterIds: z.array(id), excerpt: z.string().max(120000) }).nullable(),
  continuity: z.object({
    location: short, objects: z.array(short), events: z.array(short).max(200),
    relationships: z.array(short), previousDialogue: z.array(short).max(200), arc: z.number().int().positive(),
  }),
  readingPosition: z.number().int().nonnegative(),
});
export type ComicBook = z.infer<typeof comicBookSchema>;
export const emptyComicInput = (): ComicInput => ({
  title: '', concept: '', genre: 'Adventure', tone: 'Hopeful', setting: '', direction: '',
  artStyle: 'classic', pageCount: 4, characterIds: [], teamIds: [], starterCast: true,
});

/** Cross-field validation also protects imported/previously saved records. */
export function validateComic(value: unknown): ComicBook {
  const book = comicBookSchema.parse(value);
  const castIds = new Set(book.cast.map(c => c.id));
  if (castIds.size !== book.cast.length) throw new Error('A comic contains duplicate character references.');
  if (book.readingPosition > book.pages.length) throw new Error('The saved reading position is outside this comic.');
  const pageIds = new Set<string>();
  const panelIds = new Set<string>();
  for (const [index, page] of book.pages.entries()) {
    if (page.order !== index + 1 || pageIds.has(page.id)) throw new Error('Comic pages must have unique identifiers and consecutive reading order.');
    pageIds.add(page.id);
    const expected = { two: 2, three: 3, four: 4, cinematic: 3, dramatic: 3, mixed: 4 }[page.layout];
    if (page.panels.length !== expected) throw new Error('The panel count does not match this comic page layout.');
  }
  for (const page of [{ panels: [book.cover.scene] }, ...book.pages]) {
    for (const [index, panel] of page.panels.entries()) {
      if (panel.order !== index + 1 || panelIds.has(panel.id)) throw new Error('Comic panels must have unique identifiers and consecutive reading order.');
      panelIds.add(panel.id);
      const actors = new Set(panel.actors.map(a => a.characterId));
      if (!actors.size || actors.size !== panel.actors.length || [...actors].some(i => !castIds.has(i))) throw new Error('Every illustrated panel needs valid, unique character references.');
      if (new Set(panel.dialogue.map(d => d.id)).size !== panel.dialogue.length) throw new Error('A panel contains duplicate dialogue identifiers.');
      if (panel.dialogue.some(d => !actors.has(d.characterId))) throw new Error('A speech bubble must belong to a character present in its panel.');
      if (panel.history.some(h => h.snapshot.id !== panel.id)) throw new Error('A panel history belongs to a different panel.');
    }
  }
  return book;
}
