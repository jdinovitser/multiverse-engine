import {
  characterInputSchema, emptyInput, now, uid, type Character, type CharacterInput,
  type CharacterPower, type DossierSection, DOSSIER_SECTIONS,
} from './models';
import { choose, hash, INSPIRATIONS, motifFor } from './narrative-data';
export { INSPIRATIONS } from './narrative-data';

export function inspire(index = Math.floor(Math.random() * INSPIRATIONS.length)): CharacterInput {
  if (!Number.isFinite(index)) throw new Error('Choose a valid inspiration number.');
  index = Math.trunc(index);
  const idea = INSPIRATIONS[((index % INSPIRATIONS.length) + INSPIRATIONS.length) % INSPIRATIONS.length]!;
  return { ...emptyInput(), category: idea.category, concept: idea.concept };
}
export function identityText(c: Pick<Character, 'name' | 'alias' | 'category' | 'species' | 'age' | 'home' | 'alignment' | 'quote' | 'appearance'>): string {
  return `${c.name}\nAlias: ${c.alias}\nType: ${c.category}\nSpecies: ${c.species}\nAge: ${c.age}\nHome: ${c.home}\nAlignment: ${c.alignment}\nSignature quote: ${c.quote}\nAppearance: ${c.appearance}`;
}
function normalized(input: CharacterInput): CharacterInput {
  return characterInputSchema.parse(Object.fromEntries(Object.entries(input).map(([k, v]) => [k, v.trim()])));
}
export function generateCharacter(raw: CharacterInput, seed?: number): Character {
  const input = normalized(raw);
  const s = seed ?? hash(JSON.stringify(input));
  const motif = motifFor(`${input.concept} ${input.abilities}`);
  const name = input.name || `${choose(motif.names, s)} ${choose(['Vale', 'Voss', 'Finch', 'Morrow', 'Thorn', 'Wick', 'Pike', 'Ash'], s, 3)}`;
  const category = input.category;
  const villain = /villain/i.test(category);
  const antihero = /antihero/i.test(category);
  const home = input.home || motif.home;
  const species = input.species || motif.species;
  const age = choose(['Age unknown; old enough to remember the place before it had a name', 'Thirty-one, according to the only surviving document', 'Apparently young; their earliest memory is much older', 'Eighty-three ordinary years, with several unexplained gaps'], s, 1);
  const personality = input.personality || choose(
    villain ? ['meticulous, persuasive, and wounded by public embarrassment', 'charming in private and inflexible when challenged', 'inventive, impatient, and surprisingly loyal to one old friend'] :
      antihero ? ['dryly funny, guarded, and uncomfortable with praise', 'practical, stubborn, and gentler than their reputation suggests', 'suspicious of institutions but attentive to individuals'] :
        ['observant, quietly stubborn, and loyal once trust is earned', 'earnest, inventive, and quick to apologize for the wrong thing', 'patient with strangers and unexpectedly impatient with themselves'], s, 2);
  const motivation = input.motivation || (villain ? 'prove that their once-dismissed idea deserves to shape the world' : antihero ? 'make amends without asking anyone to forgive them' : 'make sure someone else is not abandoned the way they once were');
  const fear = input.fear || motif.fear;
  const habit = input.habits || choose(['keeps a notebook of promises and crosses none out until they are kept', 'repairs small broken objects while avoiding difficult conversations', 'rehearses important apologies long after the intended listener has left', 'saves every handwritten note, even the rude ones'], s, 4);
  const alignment = input.alignment || (villain ? 'Order at a personal cost; believes the end can justify the means' : antihero ? 'Protective but distrustful of rules' : 'Compassion before convenience');
  const appearance = input.appearance || `Recognizable by ${choose(['a carefully repaired coat', 'ink-stained gloves', 'a battered satchel covered in old addresses', 'a scarf knotted around a keepsake'], s, 2)}. Their silhouette reflects life in ${home}, not a uniform imposed by a narrator.`;
  const ability = input.abilities || input.concept;
  const power: CharacterPower = {
    name: 'The established gift', effect: ability,
    mechanism: `Its established rules come from this premise: “${input.concept}” Nothing in this dossier removes a restriction in that premise.`,
    limitation: `${motif.cost}${input.fear ? ` Fear of ${input.fear} can interrupt a careful attempt.` : ''}`,
    use: `Instead of solving every problem at once, ${name} uses it for one specific task: ${motif.task}.`,
    sideEffect: motif.sideEffect,
  };
  const quote = choose([
    '“Tell me what you need. Not what you think I can do.”',
    '“An explanation is not the same as an excuse. I have tried both.”',
    '“We can do the impressive thing later. First, the necessary thing.”',
    '“Keep the promise small enough to keep. Then keep it.”',
    '“If this becomes a legend, please leave the embarrassing parts in.”',
  ], s, villain ? 2 : 0);
  const identity = identityText({ name, alias: motif.alias, category, species, age, home, alignment, quote, appearance });
  const originOpen = choose([
    `Before anyone called ${name} “${motif.alias},” there was a much smaller story in ${home}.`,
    `The official record of ${home} contains no satisfactory explanation for ${name}. The unofficial one begins with a promise.`,
    `${name} remembers the sound of ${home} more clearly than the date of their own arrival.`,
    `Ask three people in ${home} where ${name} came from and you will hear three stories. They agree about only one event.`,
  ], s);
  const origin = `${originOpen}\n\nThe central truth is simple: ${input.concept} This is the premise of their life, not a disguise to be discarded when a plot becomes inconvenient. As ${species}, they learned to notice which parts of daily life made room for them and which did not.\n\nEverything changed when ${motif.incident}. Among the things left behind was ${motif.object}. ${name} did not immediately understand it. They made one small decision—to stay and investigate rather than disappear—and someone who had expected to face the problem alone remembered that choice.`;
  const backstory = `${name}'s early life in ${home} was shaped less by spectacular victories than by the effort of fitting an extraordinary circumstance into ordinary routines. ${input.concept} Their abilities brought expectations long before they brought understanding.\n\nA formative failure came when ${name} tried to ${motif.task}. They trusted a quick explanation and neglected a person who needed to be heard. ${motif.cost} The result was not the end of the world, but it was the end of somebody's trust. That smaller loss proved harder to repair.\n\nAfterward, ${name} began to ${habit}. This was a way to practice responsibility without announcing a transformation. One person noticed; another interpreted it as manipulation. Both reactions stayed with them.\n\nNow their aim is to ${motivation}. The unresolved question is whether they can pursue it without repeating the mistake that made it necessary. Their fear—${fear}—is not an incidental quirk. It shapes whom they ask for help, which risks they take, and which truths they are tempted to avoid.`;
  const dossier = {
    identity, origin, backstory,
    personality: `${name} is ${personality}. Their humor comes from noticing the gap between grand plans and ordinary inconvenience; whether a joke lands depends on how much they trust the listener.\n\nEmotionally, they tend to act before admitting what matters. They ${habit}. Wanting to ${motivation} makes them determined, but it also makes criticism feel more personal than they admit. Their fear of ${fear} can make them evasive precisely when honesty would help.\n\nThey are likable when they take another person's small difficulty seriously. They are difficult when they assume understanding a problem gives them the right to make everyone else's decisions.`,
    powers: `${power.name}: ${power.effect}\n\nHow it works: ${power.mechanism}\n\nLimits and cost: ${power.limitation}\n\nIn practice: ${power.use}\n\nSide effects: ${power.sideEffect} These are narrative consequences, not additional powers.`,
    strengths: `Established ability: ${ability}\n\nBeyond the extraordinary, ${name}'s strengths come from being ${personality}. They notice small inconsistencies and remember when someone has been overlooked. Their familiarity with ${home} provides practical knowledge an outsider would miss.\n\nThey become most effective when they admit the limit of their own perspective and let an ally handle a task they cannot. Determination to ${motivation} keeps them present after the impressive solution has failed.`,
    weaknesses: `${motif.cost}\n\nTheir fear of ${fear} has a practical consequence: under pressure they may conceal uncertainty, delay asking for help, or choose the familiar mistake over an unfamiliar risk. An opponent who notices this does not need a stronger power; patience may be enough.\n\nTheir most important restriction remains whatever is established in the original concept: ${input.concept} No later story should quietly remove that restriction. Recovery requires rest, a second perspective, and an honest account of what went wrong—not a surprise new ability.`,
    secrets: `${name} once had an opportunity to prevent the formative failure described in their past, but hesitated because being useful felt safer than being known. They have let another person believe the delay was unavoidable.\n\n${choose(['The person they failed kept the evidence, but has never demanded an explanation.', 'Someone in their world knows the truth and is waiting for an apology rather than revenge.', 'The keepsake they carry was given by the person who suffered the consequences, not by an admirer.'], s, 2)} Revealing this would threaten their reputation while offering a real chance to repair trust.`,
    relationships: `An ally could be someone who values ${name}'s ordinary reliability rather than their unusual gift. A rival could share the wish to ${motivation} but reject the method. A mentor or family connection might remember who they were before the incident in ${home}.\n\nThese are possibilities, not established people. Connect actual saved characters in My Universe to make a relationship part of your continuity. Suggestions never silently rewrite either character's history.`,
    reputation: `In ${home}, ${name} is known as ${motif.alias}. People who saw the incident disagree about whether it demonstrated courage, recklessness, or both. ${villain ? 'Authorities distrust the ambition; a few people understand the grievance without endorsing the plan.' : 'Some neighbors defend them; others remember the practical cost more clearly than the good intention.'}\n\nThose who know them personally describe ${personality}. Their public reputation can change after a visible choice, but one dramatic act will not erase the people who still need an explanation.`,
    profile: `Power profile: ${input.abilities ? 'Focused and conditional' : 'Premise-led and situational'}. The gift is “${ability}”. Its value depends on preparation, context, and the limits already written above—not a numerical combat score.\n\nWeirdness profile: ${choose(['Quietly uncanny', 'Wonderfully inconvenient', 'A remarkable exception', 'Strange with a human consequence'], s)}. The unusual premise becomes interesting because ${name} still wants to ${motivation}. These are descriptive writing aids, not competitive statistics.`,
    development: `A constructive arc begins when ${name} tells the truth about a failure before being forced to. They could learn to ${motivation} with others rather than on others' behalf. An ally who questions them without abandoning them would matter more than another ability.\n\nA darker arc begins when fear of ${fear} becomes an excuse to control other people's choices. The same persistence that can make them a protector could make them a formidable antagonist.\n\nA turning point should ask for a specific sacrifice: reputation, certainty, or the easy solution. The character changes through that choice; established powers and memories do not simply vanish.`,
  };
  const time = now();
  return { id: uid('character'), createdAt: time, updatedAt: time, name, alias: motif.alias, category, species, age, home, alignment, quote, appearance, input, dossier, favorite: false, generation: 0, history: [] };
}
export function regenerateSection(character: Character, key: DossierSection, seed = Date.now()): Character {
  if (!(key in DOSSIER_SECTIONS)) throw new Error('Choose an existing dossier section.');
  const candidate = generateCharacter({ ...character.input, name: character.name, category: character.category, species: character.species, home: character.home, alignment: character.alignment, appearance: character.appearance }, seed);
  let section = candidate.dossier[key];
  if (key === 'identity') section = identityText(character);
  // Regenerating prose must not replace the ability the user has already established.
  if (['origin', 'backstory', 'development', 'reputation'].includes(key)) {
    section += `\n\nContinuity note: ${character.name}'s established powers and restrictions remain as written in Powers & abilities. This variation changes the telling, not those facts.`;
  }
  if (key === 'powers') {
    section = `${character.dossier.powers}\n\nAnother practical application: ${choose(['ask an ally to check the result before relying on it', 'practice on a small, reversible problem before risking an irreversible one', 'use the ability to reveal a question rather than to dictate an answer', 'work alongside someone whose ordinary skills cover its limitations'], seed)}. The established gift and its costs remain unchanged.`;
  }
  if (section === character.dossier[key]) {
    const perspective = choose([
      `A scene can test this detail when ${character.name} must decide what to tell a person who distrusts them.`,
      `Show this through a small decision in ${character.home}, before anyone asks for a spectacular demonstration.`,
      `An ally could interpret this differently from ${character.name}; write both accounts before deciding which is fair.`,
      `This becomes consequential when keeping appearances would mean letting someone else carry the practical cost.`,
    ], seed);
    section += `\n\nA different angle: ${perspective}`;
  }
  return { ...character, dossier: { ...character.dossier, [key]: section }, generation: character.generation + 1, updatedAt: now() };
}
export function makeWeirder(character: Character, seed = Date.now()): Character {
  const twist = choose([
    { gift: 'every deliberate use must first be announced in an unnecessarily formal whisper', cost: 'An accidental interruption means they must start the attempt again. Asking for help becomes a practical necessity.' },
    { gift: 'each successful use leaves behind a tiny handwritten receipt listing one feeling they tried to hide', cost: 'The original cost still applies, and secrecy now has a physical paper trail.' },
    { gift: 'the gift responds more precisely when they admit an embarrassing truth before using it', cost: 'A rehearsed lie makes it falter; honesty helps precision but does not remove any original restriction.' },
    { gift: 'an invisible audience of exactly three extremely polite moths applauds each successful use', cost: 'The applause gives away their location. It grants no extra strength and cannot override the original limits.' },
    { gift: 'a miniature librarian appears after each use to demand the return of one borrowed object', cost: 'Until the overdue object is returned, the character is distracted rather than granted a new ability.' },
  ], seed);
  return { ...character, generation: character.generation + 1, updatedAt: now(), dossier: {
    ...character.dossier,
    powers: `${character.dossier.powers}\n\nNew complication: ${twist.gift}. This modifies how the existing gift is experienced; it does not replace it.`,
    weaknesses: `${character.dossier.weaknesses}\n\nConsequence of the new complication: ${twist.cost}`,
    personality: `${character.dossier.personality}\n\nThe newest complication tests their sense of dignity: ${twist.gift}. Whether they laugh, resent it, or ask an ally for help is a choice for their next story.`,
  } };
}
export function exportCharacter(character: Character): string {
  return [`COMIC LAB — ${character.name}`, `${character.category} · ${character.alias}`, `Original concept: ${character.input.concept}`, ...Object.entries(DOSSIER_SECTIONS).map(([key, title]) => `\n## ${title}\n${character.dossier[key as DossierSection]}`)].join('\n\n');
}
