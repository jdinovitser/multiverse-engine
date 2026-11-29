import {
  now, uid, type CastMember, type Character, type CharacterRelationship, type Matchup, type MatchupInput,
  type Story, type StoryInput, type Team, type TeamInput,
} from './models';
import { choose, hash, motifFor } from './narrative-data';

export function castOf(character: Character): CastMember {
  return { id: character.id, name: character.name, category: character.category, concept: character.input.concept,
    powers: character.dossier.powers, weaknesses: character.dossier.weaknesses, personality: character.dossier.personality,
    motivation: character.input.motivation || character.dossier.development.split('\n')[0]!, secret: character.dossier.secrets, home: character.home, origin: character.dossier.origin, backstory: character.dossier.backstory, appearance: character.appearance };
}
function activeCast(characterIds: string[], teamIds: string[], characters: Character[], teams: Team[]): Character[] {
  for (const teamId of teamIds) if (!teams.some(t => t.id === teamId)) throw new Error('One selected team no longer exists. Choose a saved team.');
  const ids = [...new Set([...characterIds, ...teams.filter(t => teamIds.includes(t.id)).flatMap(t => t.members.map(m => m.characterId))])];
  if (!ids.length) throw new Error('Choose at least one saved character or a team with members.');
  const found = ids.map(id => characters.find(c => c.id === id));
  if (found.some(c => !c)) throw new Error('One selected character no longer exists. Choose a saved character.');
  return found as Character[];
}
function concise(text: string, length = 480): string {
  if (text.length <= length) return text;
  const sentence = text.slice(0, length).match(/^([\s\S]*[.!?])(?:\s|$)/)?.[1];
  return sentence || `${text.slice(0, length).trim()}…`;
}
export function suggestConnection(a: Character, b: Character): { type: string; description: string } {
  if (a.id === b.id) throw new Error('Choose two different characters.');
  if (a.home.toLowerCase() === b.home.toLowerCase()) return { type: 'Shared origin', description: `${a.name} and ${b.name} both come from ${a.home}. They might remember the same place differently. Ask what each is leaving out before making this part of their history.` };
  if (/villain/i.test(a.category) !== /villain/i.test(b.category)) return { type: 'Uneasy alliance', description: `${a.name}'s goal and ${b.name}'s methods could force a temporary alliance. ${a.name}'s premise (“${a.input.concept}”) creates a complication the other cannot solve alone. Decide the debt they owe each other.` };
  return { type: 'Unexpected friendship', description: `${a.name} and ${b.name} could meet while trying to solve the same ordinary problem with very different abilities. One knows ${a.home}; the other brings experience of ${b.home}. Decide who first trusted whom.` };
}
export function generateTeam(input: TeamInput, characters: Character[], relationships: CharacterRelationship[] = []): Team {
  if (!input.name.trim()) throw new Error('Give your team a name.');
  if (!input.members.length) throw new Error('Choose at least one team member.');
  if (new Set(input.members.map(m => m.characterId)).size !== input.members.length) throw new Error('Each character can join a team only once.');
  if (!input.members.some(m => m.characterId === input.leaderId)) throw new Error('Choose a leader from the team members.');
  const cast = activeCast(input.members.map(m => m.characterId), [], characters, []);
  const leader = cast.find(c => c.id === input.leaderId)!;
  const names = cast.map(c => c.name).join(', ');
  const known = relationships.filter(r => cast.some(c => c.id === r.fromId) && cast.some(c => c.id === r.toId));
  const time = now();
  return { ...input, name: input.name.trim(), id: uid('team'), createdAt: time, updatedAt: time,
    description: input.description.trim() || `${names}: an alliance built around what each can contribute, not around identical beliefs.`,
    origin: `${input.name} began when ${leader.name} needed help that their established ability could not supply. ${cast.map(c => `${c.name} brought the experience of ${c.home} and this particular circumstance: ${c.input.concept} Their existing history mattered: ${concise(c.dossier.backstory, 360)}`).join('\n\n')} They agreed on a limited first task before trusting one another with a larger cause.`,
    objective: input.objective.trim() || `Protect the people and places their members cannot look after alone, beginning with ${leader.home}.`,
    strengths: cast.map(c => `${c.name}${input.members.find(m => m.characterId === c.id)?.role ? ` (${input.members.find(m => m.characterId === c.id)!.role})` : ''}: ${concise(c.dossier.strengths, 370)}`).join('\n\n'),
    weaknesses: cast.map(c => `${c.name}: ${concise(c.dossier.weaknesses, 330)}`).join('\n\n') + '\n\nA shared plan must make room for these limits. Putting everyone under the same pressure can expose all of them at once.',
    chemistry: `${leader.name} is the designated leader, but leadership does not make their judgment infallible. ${cast.map(c => `${c.name}: ${concise(c.dossier.personality, 240)}`).join('\n\n')}\n\n${known.length ? `Established connections: ${known.map(r => r.description).join(' ')}` : 'No shared history is assumed. Their first story can establish the trust this profile only proposes.'}`,
    conflicts: `${cast.map(c => `${c.name} wants ${c.input.motivation || 'their choices to matter beyond their unusual ability'}.`).join(' ')} Disagreement begins when those aims demand different priorities. ${leader.name} must ask whose risk is being treated as acceptable, rather than treating every objection as disloyalty.`,
  };
}

function side(input: MatchupInput, id: string, characters: Character[], teams: Team[]) {
  if (input.participantType === 'characters') {
    const c = characters.find(c => c.id === id);
    if (!c) throw new Error('Select a saved character on each side.');
    return { name: c.name, cast: [c] };
  }
  const team = teams.find(t => t.id === id);
  if (!team) throw new Error('Select a saved team on each side.');
  return { name: team.name, cast: activeCast([], [team.id], characters, teams) };
}
function contextualEvidence(cast: Character[], environment: string): { advantage: string; difficulty: string; score: number } {
  const context = environment.toLowerCase();
  const words: string[] = context.match(/[a-z]{4,}/g) || [];
  let score = 0;
  let advantage = `${cast[0]!.name} can use preparation and their documented ability rather than inventing a new one`;
  let difficulty = `${cast[0]!.name}'s established limitations still apply`;
  for (const c of cast) {
    const fear = c.input.fear.toLowerCase();
    const powers = `${c.input.abilities} ${c.input.concept}`.toLowerCase();
    const homeWords: string[] = c.home.toLowerCase().match(/[a-z]{4,}/g) || [];
    const homeMatch = words.find(w => homeWords.includes(w) && !['city', 'world', 'place', 'under'].includes(w));
    const stem = (word: string) => word.replace(/ies$/, 'y').replace(/s$/, '');
    const fearWords = (fear.match(/[a-z]{4,}/g) || []).map(stem);
    const fearMatch = words.find(w => fear.indexOf(w) >= 0 || fearWords.indexOf(stem(w)) >= 0);
    const powerMatch = words.find(w => powers.includes(w) && !['with', 'only', 'their', 'when', 'that', 'from'].includes(w));
    if (homeMatch) { score += 2; advantage = `${c.name} knows ${c.home}, giving them practical familiarity with the ${homeMatch} setting`; }
    if (powerMatch) { score += 1; advantage = `${c.name}'s established premise explicitly concerns ${powerMatch}: ${c.input.abilities || c.input.concept}`; }
    if (fearMatch) { score -= 3; difficulty = `${c.name}'s stated fear of ${c.input.fear} is directly present in this setting, so hesitation has a concrete cause`; }
    if (/complete darkness|pitch.dark|no light/.test(context) && /shadow|dark|invisib/.test(powers)) { score += 2; advantage = `${c.name}'s established relationship to darkness suits the absence of light`; }
  }
  return { advantage, difficulty, score };
}
export function generateMatchup(input: MatchupInput, characters: Character[], teams: Team[], relationships: CharacterRelationship[] = []): Matchup {
  if (!input.leftId || !input.rightId || input.leftId === input.rightId) throw new Error('Choose two different saved characters or teams.');
  const left = side(input, input.leftId, characters, teams);
  const right = side(input, input.rightId, characters, teams);
  const environment = input.environment.trim() || 'a public crossing where neither side has prepared the ground';
  const l = contextualEvidence(left.cast, environment);
  const r = contextualEvidence(right.cast, environment);
  const connection = relationships.filter(rel => left.cast.some(c => c.id === rel.fromId || c.id === rel.toId) && right.cast.some(c => c.id === rel.fromId || c.id === rel.toId));
  const cooperative = /alliance|friendly|survival/.test(input.scenario.toLowerCase());
  const winner = l.score === r.score ? null : l.score > r.score ? left : right;
  const evidence = l.score > r.score ? l : r;
  const time = now();
  const conclusion = cooperative
    ? `${left.name} and ${right.name} finish by negotiating a division of responsibility. One handles the first obstacle while the other checks the consequence. Their limits do not disappear; the plan succeeds because it accounts for them. ${connection.length ? 'The encounter adds a new event to their existing relationship without erasing its complications.' : 'This is the beginning of possible trust, not an automatic lifelong alliance.'}`
    : winner
      ? `${winner.name} gains the immediate initiative by recognizing the constraint in the environment before trying to overpower the other side. The encounter ends with a choice to withdraw, negotiate, or continue the rivalry; an advantage is not the same as an inevitable victory.`
      : `${left.name} and ${right.name} reach an impasse. Neither has an established fact that justifies an automatic victory here. They can negotiate, leave with a new rivalry, or let the next story decide what each is willing to sacrifice.`;
  return { ...input, environment, id: uid('matchup'), createdAt: time, updatedAt: time, title: `${left.name} × ${right.name}: ${input.scenario}`,
    leftName: left.name, rightName: right.name, characterIds: [...new Set([...left.cast, ...right.cast].map(c => c.id))], cast: [...new Map([...left.cast, ...right.cast].map(c => [c.id, castOf(c)])).values()],
    report: {
      setup: `${input.scenario} at ${environment}. ${left.name} arrives to settle an unfinished obligation; ${right.name} needs access to the same place before the opportunity closes. ${connection.length ? `Their established connection matters: ${connection.map(c => `${c.type}: ${c.description}`).join(' ')}` : 'They have no established relationship in this universe. This scenario proposes a meeting; it does not silently add a shared past.'}`,
      personalities: [...left.cast, ...right.cast].map(c => `${c.name}: ${concise(c.dossier.personality, 340)}`).join('\n\n'),
      advantages: `${left.name}: ${l.advantage}.\n\n${right.name}: ${r.advantage}.\n\nEstablished abilities:\n${[...left.cast, ...right.cast].map(c => `${c.name}: ${concise(c.dossier.powers, 440)}`).join('\n\n')}`,
      vulnerabilities: `${left.name}: ${l.difficulty}.\n${left.cast.map(c => `${c.name}: ${concise(c.dossier.weaknesses, 360)}`).join('\n')}\n\n${right.name}: ${r.difficulty}.\n${right.cast.map(c => `${c.name}: ${concise(c.dossier.weaknesses, 360)}`).join('\n')}`,
      strategy: input.scenario === 'Battle of wits'
        ? `${left.name} tests an assumption before committing to a claim. ${right.name} asks for a demonstration that can be independently checked. The decisive tool is a good question, not an unmentioned power. Each must decide whether admitting uncertainty is worth the loss of appearances.`
        : input.scenario === 'Complete chaos'
          ? `Both begin with a sensible plan. Unfortunately, the crossing is also hosting a badly organized public rehearsal. ${left.name} has to distinguish a real emergency from a prop; ${right.name} must get a useful instruction heard over contradictory announcements. Their documented abilities remain the same even when the circumstances become ridiculous.`
          : `${left.name} first attempts a narrow use of their documented abilities and leaves room to retreat. ${right.name} watches for the limitation rather than charging into the strongest part of that plan. ${cooperative ? 'An explicit agreement about roles is safer than assuming their aims are identical.' : 'The scenario turns on timing, local knowledge, and the willingness to change approach.'}`,
      twist: `The object both sides need is not being guarded. It has been entrusted to a witness who will only cooperate after hearing why it matters. ${left.name} and ${right.name} cannot obtain consent by demonstrating a stronger gift. ${input.scenario === 'Friendly competition' ? 'The witness turns out to have misunderstood the rules of the competition.' : 'The apparent contest has concealed a third person’s very ordinary concern.'}`,
      turningPoint: winner ? `${winner.name} notices that ${evidence.advantage}. That creates a specific opening, not a universal ranking. ${evidence.difficulty}. Acknowledging both facts makes the next choice credible.` : `Neither side has a documented contextual edge strong enough to settle the encounter. The turning point is who first explains a real limitation and risks letting the other person respond.`,
      conclusion,
      verdict: cooperative ? `Shared advantage through cooperation, not a combat winner. ${l.advantage}; ${r.advantage}. Their next story can test whether that arrangement lasts.`
        : winner ? `${winner.name} has a provisional situational advantage: ${evidence.advantage}. This is a writing interpretation of established facts, not a simulation, numerical power ranking, or guaranteed result.`
          : 'No justified automatic winner. With the facts and setting supplied, neither side has a decisive contextual advantage. Add a specific environmental constraint or choose a different scenario to explore another outcome.',
    },
  };
}

function prose(cast: CastMember[], input: Pick<StoryInput, 'type' | 'tone' | 'setting' | 'length' | 'instructions'>, seed: number, chapterNumber: number, previous?: string): string {
  const lead = cast[0]!;
  const partner = cast[1];
  const motif = motifFor(`${lead.concept} ${lead.powers}`);
  const setting = input.setting.trim() || lead.home;
  const genre = input.type.toLowerCase();
  const comedy = /comedy|funny|humor|light/.test(`${genre} ${input.tone}`.toLowerCase());
  const mystery = /mystery|horror/.test(genre);
  const redemption = /redemption/.test(genre);
  const premise = concise(lead.concept, 1000);
  const paragraphs: string[] = [];
  if (previous) {
    const ending = previous.trim().split('\n\n').filter(Boolean).at(-1)!;
    paragraphs.push(`${choose(['The next morning did not undo the decision.', 'There was no clean border between the last choice and its consequences.', 'By the time the door opened again, the easy explanation had stopped being useful.'], seed)} ${lead.name} returned to ${setting} carrying the unfinished question from the previous chapter.`);
    paragraphs.push(`What had already happened still mattered: ${concise(ending, 550)} Neither a new day nor a new chapter could quietly erase it.`);
    paragraphs.push([
      `The first consequence was a request for an honest account. The person helped in the previous chapter wanted to know what had been risked on their behalf. ${lead.name} could no longer substitute a successful result for permission.`,
      `The account from the previous encounter had reached someone who disputed a small but important detail. ${lead.name} needed to find the original witness before a useful version of events hardened into an inaccurate legend.`,
      `The witness now faced pressure to simplify their testimony. ${lead.name}'s task had changed from solving the original problem to protecting the person's right to give a complicated answer.`,
      `With the testimony secure, the remaining question was personal: who would accept responsibility for the cost? ${lead.name} arranged a meeting at ${setting}, knowing that an explanation could not force forgiveness.`,
      `The object could finally be returned. Its owner asked for one last thing: that the account include the ordinary people who had made the outcome possible. ${lead.name} had to decide how much of the legend to surrender.`,
    ][(chapterNumber - 2) % 5]!);
  } else if (/origin/.test(genre)) {
    paragraphs.push(`Long before anyone knew what to call ${lead.name}, ${setting} was simply the place where daily life happened. ${premise} There was no single announcement that an ordinary life had become extraordinary. There was ${motif.object}, and the decision to pick it up.`);
  } else if (mystery) {
    paragraphs.push(`${lead.name} noticed the absence before the object: a clean space where ${motif.object} should have been. In ${setting}, people were more willing to describe what they expected to see than what they had actually witnessed.`);
  } else if (comedy) {
    paragraphs.push(`The notice at ${setting} said the situation was entirely under control. Someone had underlined “entirely” three times and added “probably” in much smaller handwriting. ${lead.name} decided this was not reassuring.`);
  } else {
    paragraphs.push(`${choose(['At the edge of the evening,', 'Before the first announcement of the day,', 'After the last visitor had gone,', 'On a day that had seemed determined to remain ordinary,'], seed)} ${lead.name} found ${motif.object} at ${setting}. It looked less like an invitation to adventure than somebody else's unfinished responsibility.`);
  }
  if (!previous) paragraphs.push(`The circumstance that made ${lead.name} unusual was no secret to the narrator: ${premise} To everyone nearby, though, the immediate problem was simpler. Somebody needed to ${motif.task}, and the available time was running out.`);
  if (/eerie|dark|horror|spooky|ominous|uneasy/.test(input.tone.toLowerCase())) paragraphs.push(`No one at ${setting} could account for the quiet. Ordinary sounds arrived a fraction too late, as if someone out of sight were deciding whether to repeat them. ${lead.name} kept their explanation practical, but checked the doorway twice.`);
  else if (/tender|warm|gentle|hopeful/.test(input.tone.toLowerCase())) paragraphs.push(`Someone had left a warm drink and an empty chair. In ${setting}, where everyone seemed to want an answer, the small invitation to sit down felt unexpectedly kind. ${lead.name} accepted it before making another promise.`);
  paragraphs.push(partner
    ? `${partner.name} arrived with a different way of seeing the problem. ${concise(partner.concept, 600)} “Before we agree on a solution,” ${partner.name} said, “tell me what we are assuming.” It was an inconvenient question, which was why ${lead.name} paid attention.\n\n${partner.name}'s contribution had an established basis: ${concise(partner.powers, 460)} Its limits mattered just as much: ${concise(partner.weaknesses, 500)} They made no claim that working together removed those costs.`
    : `A witness waited beside the crossing, watching ${lead.name} rather than the object. “Before you agree to help,” the witness said, “you should know what the last person was afraid to ask.” It was the sort of sentence that made a quick promise dangerous.`);
  if (cast.length > 2) paragraphs.push(`They were not alone. ${cast.slice(2).map(c => `${c.name} brought a distinct complication: ${concise(c.concept, 350)} Their contribution was grounded in ${concise(c.powers, 250)} Their limiting circumstance remained: ${concise(c.weaknesses, 250)}`).join('\n\n')} They divided the practical tasks rather than assuming that the most unusual ability should decide every question.`);
  if (lead.backstory) paragraphs.push(`The past had not stopped applying. ${concise(lead.backstory, 700)} ${lead.name} recognized the danger of letting a familiar pattern decide a new situation without examining it.`);
  const genreBeat: Record<string, string> = {
    'origin story': `The important discovery was not a new power but a rule. ${lead.name} learned what the established gift could cost before anyone thought to ask for a public demonstration. Choosing a name could wait; choosing what to do with the consequence could not.`,
    adventure: `The route through ${setting} was about to close. Getting through it would require a sequence of ordinary tasks—find the witness, check the crossing, carry the message—without treating the gift as a way to skip the difficult one.`,
    mystery: `The witness had described an observation as if it were a conclusion. ${lead.name} separated the two on a scrap of paper. One missing detail changed who could have known about ${motif.object}, and when.`,
    comedy: `The emergency committee had prepared twelve contradictory forms and no working pen. ${lead.name} borrowed a pencil from the person being officially ignored. The committee recorded this as an unexpected procedural development.`,
    horror: `A second sound answered from the empty part of ${setting}. It used the witness's exact pause before speaking, but the witness had left. ${lead.name} did not acquire a new way to fight it; they had to decide which familiar sound not to follow.`,
    drama: `The dispute was not really about the object. It was about who had been asked to carry the cost without being told. ${lead.name} could defend a good intention or listen to the person affected, but could not do both at once.`,
    rivalry: `${partner?.name || 'The other claimant'} wanted a public demonstration; ${lead.name} wanted a correct account. They agreed on a test with an independent witness, knowing that winning by changing the rules would settle nothing.`,
    friendship: `Before asking for an extraordinary favor, ${partner?.name || 'the witness'} helped with a small ordinary task. ${lead.name} noticed that the help had come without a demand in return. Trust began with that asymmetry, not with a declaration of permanent loyalty.`,
    redemption: `The person affected by the old mistake did not ask for a rescue. They asked for an account that did not make them a footnote. ${lead.name} had to stop rehearsing an explanation long enough to hear the actual request.`,
    crossover: `${lead.home} and ${partner?.home || setting} had different explanations for the same object. Neither world's familiar rules could simply overrule the other's. They compared what each could verify and kept their established limitations intact.`,
    'alternate reality': `In this explicitly alternate telling, ${lead.name} made the choice they had once avoided: asking the affected person first. The saved origin was not erased. This was a separate question about what that one different decision could change.`,
    sequel: `The dossier's earlier choices had left an obligation unfinished. ${lead.name} returned not to repeat the impressive part but to answer the quieter question of who would live with its consequences. A sequel needed to begin there, with the past still true.`,
  };
  if (genreBeat[genre]) paragraphs.push(genreBeat[genre]!);
  for (const c of cast) {
    if (c.powers.includes('New complication:')) {
      const complication = c.powers.split('New complication:').at(-1)!;
      const cost = c.weaknesses.split('Consequence of the new complication:').at(-1)!;
      paragraphs.push(`${c.name}'s recent complication did not vanish for the convenience of the story: ${concise(complication, 900)} Its consequence was part of the plan: ${concise(cost, 700)}`);
    }
  }
  if (input.instructions.trim()) {
    const instructions = input.instructions.trim();
    const directive = /enemy|antagonist|villain/i.test(instructions) ? 'A new opponent had begun directing witnesses toward a convenient but misleading account. The opponent needed cooperation, not a new unexplained superpower, which made refusal matter.'
      : /secret|reveal|past/i.test(instructions) ? `The uncomfortable fact in ${lead.name}'s past could not remain merely decorative. ${concise(lead.secret, 800)}`
        : /ally|friend|met/i.test(instructions) ? 'An unexpected ally offered help on one condition: their ordinary account of events had to be taken seriously before anyone reached for an extraordinary solution.'
          : /redemp|forgiv|apolog/i.test(instructions) ? 'Making amends would require a specific admission and a chance for the affected person to refuse. A spectacular gesture could not substitute for that choice.'
            : `They kept the proposed direction in view without treating it as an established fact or a new ability. Any change to the world would need to happen on the page, through a choice with consequences.`;
    paragraphs.push(`The next part of the case had been written as a challenge: “${instructions}” ${directive}`);
  }
  paragraphs.push(`${lead.name} considered the gift they actually had: ${concise(lead.powers, 780)} There would be no convenient second ability at the last moment. The plan had to fit this one.`);
  paragraphs.push(`The first attempt exposed the cost. ${concise(lead.weaknesses, 700)} ${lead.name} stopped rather than pretending that determination could cancel a restriction. ${partner ? `${partner.name} recognized the pause as information, not proof of failure.` : 'The witness noticed the hesitation and, for the first time, offered a detail instead of a demand.'}`);
  if (input.length !== 'Short') {
    paragraphs.push(mystery ? `Three accounts of the incident agreed on the dramatic details and disagreed about a small ordinary one. ${lead.name} asked each witness where they had been standing. The contradiction was not random: ${motif.mystery}. What looked like a lack of evidence was a reason to ask a more careful question.`
      : comedy ? `The official procedure required a signature from a supervisor who had gone to find the missing procedure. ${lead.name} wrote a polite question in the margin. ${partner ? partner.name : 'The witness'} crossed out the word “polite,” considered it, and put it back. Small cooperation was already proving more useful than grand announcements.`
        : `A person watching from the threshold described what the incident had cost them. It was not the kind of loss that looked impressive in a legend. ${lead.name} listened without planning a reply, and the goal changed from proving an ability to answering an actual need.`);
    paragraphs.push(`There was a second possibility: ${motif.mystery}. ${lead.name} had to distinguish a satisfying explanation from a supported one. ${partner ? `${partner.name} checked the practical detail neither wanted to be wrong about.` : 'They asked the witness to confirm the one detail a guess could not supply.'} The answer made the easy solution untenable.`);
  }
  if (input.length === 'Long') {
    paragraphs.push(`They returned to the place where the first version of the story had seemed obvious. A mark on the floor, a misplaced object, and a pause in an otherwise confident account made a different sequence possible. Nothing required a power they did not possess. It required patience at the very point where ${lead.name} most wanted certainty.`);
    paragraphs.push(`${partner ? `${partner.name} disagreed with the next step` : 'The witness asked whether the next step was really necessary'}. ${lead.name} could have treated the question as an obstacle. Instead, they explained the limitation they had been trying to hide. The silence afterward was uncomfortable but useful: a plan that could survive an honest objection was better than one that depended on being impressive.`);
    paragraphs.push(`The revised plan gave each person a bounded task and a way to stop if the cost became too high. ${lead.name}'s part depended on their established gift; the rest depended on observation, communication, and the consent of the person who would live with the result. The preparation took longer than the action.`);
  }
  paragraphs.push(redemption
    ? `${lead.name} put the explanation aside and made the smaller admission. “I should have asked you first.” It did not earn immediate forgiveness. It did make the next choice belong to the person who had been left out, which was the first honest change in the situation.`
    : `${lead.name} chose to explain what they could not promise. ${partner ? `${partner.name} answered by taking on the part of the task the gift could not solve.` : 'The witness supplied the missing practical detail.'} Together they made the attempt smaller, safer, and finally possible.`);
  paragraphs.push(`${choose(['The result was not a perfect resolution.', 'What changed was smaller than a victory and more durable than an explanation.', 'For a moment, nobody mistook relief for the end of the story.'], seed, 2)} The immediate task at ${setting} was resolved far enough for the affected person to decide what should happen next. ${lead.name} had used the same gift, accepted the same limits, and made a different choice.`);
  paragraphs.push(previous
    ? [
      `By the end of the meeting, ${lead.name} had given the affected person a complete account and a real choice. In return came the name of another witness. The next task was to check that account before repeating it.`,
      `The second witness corrected the public version of events. ${lead.name} wrote down the correction rather than defending a more flattering story. Now someone would have to keep that witness safe from pressure to withdraw it.`,
      `The witness chose to keep their testimony intact. ${lead.name} left with a practical arrangement for their safety and an appointment with the person still waiting for an apology.`,
      `The apology was heard, not automatically accepted. ${lead.name} respected the answer. One final practical obligation remained: return ${motif.object} to the person entitled to decide its future.`,
      `${lead.name} returned ${motif.object} and corrected the part of the legend that had left others out. This case had an ending. What remained was a quieter beginning: learning how to live with the trust it had earned.`,
    ][(chapterNumber - 2) % 5]!
    : `${comedy ? 'Someone amended the notice: “Under control, subject to revision.”' : 'At the threshold, the unfinished question remained.'} ${lead.name} kept ${motif.object}, not as a trophy but as a reminder of the account still owed. The next chapter would begin with its consequence, not with forgetting it.`);
  return paragraphs.join('\n\n');
}
export function generateStory(input: StoryInput, characters: Character[], teams: Team[], relationships: CharacterRelationship[] = [], seed?: number): Story {
  const chosen = activeCast(input.characterIds, input.teamIds, characters, teams);
  const cast = chosen.map(castOf);
  const s = seed ?? hash(JSON.stringify(input));
  const time = now();
  const title = input.title.trim() || `${cast[0]!.name} and ${choose(['the Unreturned Promise', 'the Second Account', 'the Inconvenient Invitation', 'the Wrong Door'], s)}`;
  const connections = relationships.filter(r => chosen.some(c => c.id === r.fromId) && chosen.some(c => c.id === r.toId));
  const continuity = `Original character facts are saved with this story; later edits never rewrite earlier chapters. ${connections.length ? `Established connections at creation: ${connections.map(r => `${r.type}: ${r.description}`).join(' ')}` : 'No unstated prior relationship is assumed.'} ${input.type === 'Alternate reality' ? 'This is explicitly an alternate continuity, not a replacement for the saved origin.' : ''}`;
  return { ...input, title, id: uid('story'), createdAt: time, updatedAt: time, cast, characterIds: chosen.map(c => c.id), continuity,
    chapters: [{ id: uid('chapter'), createdAt: time, updatedAt: time, title: input.type === 'Origin story' ? 'Before the name' : 'The first unfinished thing', body: `${prose(cast, input, s, 1)}${connections.length ? `\n\nTheir history mattered: ${connections.map(r => `${r.type}: ${r.description}`).join(' ')}` : ''}`, history: [] }],
  };
}
export function continueStory(story: Story, instructions = '', seed = Date.now()): Story {
  if (!story.cast.length) throw new Error('This story has no character continuity snapshot to continue.');
  const time = now();
  const number = story.chapters.length + 1;
  const body = prose(story.cast, { ...story, instructions }, seed, number, story.chapters.at(-1)!.body);
  return { ...story, updatedAt: time, chapters: [...story.chapters, { id: uid('chapter'), createdAt: time, updatedAt: time, title: `${choose(['The account still owed', 'What the witness remembered', 'A smaller promise', 'The consequence at the door', 'An honest objection'], seed)} — ${number}`, body, history: [] }] };
}
export function editChapter(story: Story, chapterId: string, title: string, body: string): Story {
  if (!title.trim() || !body.trim()) throw new Error('A chapter needs a title and text.');
  if (!story.chapters.some(c => c.id === chapterId)) throw new Error('This chapter no longer exists.');
  const time = now();
  return { ...story, updatedAt: time, chapters: story.chapters.map(c => c.id !== chapterId ? c : {
    ...c, title: title.trim(), body: body.trim(), updatedAt: time,
    history: [...c.history, { id: uid('chapter-edit'), createdAt: time, title: c.title, body: c.body }],
  }) };
}
export function matchupToStory(matchup: Matchup): Story {
  const time = now();
  // Matchup text itself is a fixed historical snapshot, not a request to regenerate a cast.
  return { id: uid('story'), createdAt: time, updatedAt: time, title: matchup.title, type: 'Rivalry', tone: matchup.scenario,
    setting: matchup.environment, length: 'Medium', instructions: '', characterIds: matchup.characterIds,
    teamIds: matchup.participantType === 'teams' ? [matchup.leftId, matchup.rightId] : [],
    cast: matchup.cast, continuity: `Saved narrative report: ${matchup.leftName} and ${matchup.rightName}. The report remains unchanged if a participant is edited or removed.`,
    chapters: [{ id: uid('chapter'), createdAt: time, updatedAt: time, title: 'The encounter', body: Object.entries(matchup.report).map(([key, text]) => `${key.replace(/([A-Z])/g, ' $1').toUpperCase()}\n${text}`).join('\n\n'), history: [] }],
  };
}
