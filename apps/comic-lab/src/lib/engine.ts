// Pure local writing rules. No network, model provider, image or speech generation.
export { generateCharacter, regenerateSection, makeWeirder, inspire, INSPIRATIONS, exportCharacter } from './character-engine';
export { generateTeam, generateMatchup, matchupToStory, generateStory, continueStory, editChapter, suggestConnection } from './story-engine';
