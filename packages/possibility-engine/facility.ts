import type { EngineInput, ExplorationSession, Possibility } from './types';
import type { DiscoveryKind, ExperimentSettings, PortalWorld, WorldRuleChange } from './facility-types';
import { addToSession, createSession, normalizeInput, processContext, validateInput } from './index';
import { hash, pick, random } from './random';
import { WORLD_PROFILES } from './facility-worlds';
export type * from './facility-types';

export const DEFAULT_EXPERIMENT_SETTINGS: ExperimentSettings = { type: 'invention', chaos: 2, imagination: 2, distortion: 2, unexpectedness: 2 };
export const EXPERIMENT_TYPES = [
  { id: 'invention' as const, label: 'Invention', description: 'An impossible object with a purpose' },
  { id: 'world' as const, label: 'Alternate world', description: 'A place with one surprising rule' },
  { id: 'character' as const, label: 'Character', description: 'A strange being with a limitation' },
  { id: 'story' as const, label: 'Short story', description: 'A discovery with a consequence' },
];
export function validateExperimentSettings(value: unknown): asserts value is ExperimentSettings {
  if (!value || typeof value !== 'object') throw new Error('Choose experiment settings before starting.');
  const s = value as ExperimentSettings;
  if (!EXPERIMENT_TYPES.some(t => t.id === s.type)) throw new Error('Choose an invention, world, character or story.');
  for (const key of ['chaos', 'imagination', 'distortion', 'unexpectedness'] as const)
    if (![1, 2, 3].includes(s[key])) throw new Error('Each experiment control must be a whole number from one to three.');
}
function seedOf(seed: number | undefined): number {
  if (seed !== undefined && !Number.isFinite(seed)) throw new Error('This experiment has an invalid seed. Please run it again.');
  return (seed ?? Date.now()) >>> 0;
}
function checkText(text: string, mode: EngineInput['mode']): string {
  const clean = normalizeInput(text);
  const check = validateInput(clean, mode);
  if (!check.valid) throw new Error(check.error);
  return clean;
}
const short = (text: string, n = 100) => text.length > n ? `${text.slice(0, n - 1).trim()}…` : text;
const TOPICS = [
  { match: /dinosaur|reptile|fossil/i, name: 'Thunderfoot', device: 'a scale-lined charge collector', effect: 'footsteps charge a bank of lamps', limit: 'it only collects energy while the animal is moving', place: 'a fern-filled charging station' },
  { match: /cloud|weather|rain/i, name: 'Nimbus', device: 'a portable weather interpreter', effect: 'patterns in condensed water become readable messages', limit: 'a sealed sample cannot predict the next storm', place: 'an observatory suspended beneath a cloud' },
  { match: /book|librar|ink/i, name: 'Palimpsest', device: 'a self-revising ink chamber', effect: 'printed sentences reorganize around a question', limit: 'every revision needs a preserved copy for comparison', place: 'a library with a catalogue of yesterday’s pages' },
  { match: /toast|bread|kitchen/i, name: 'Crumb', device: 'a heated pattern press', effect: 'toast carries instructions in a crisp edible code', limit: 'a message disappears as soon as it is eaten', place: 'a kitchen whose breakfast counter doubles as a dispatch desk' },
  { match: /gravity|backward|upside|reverse/i, name: 'Upstairs', device: 'a bounded gravity chamber', effect: 'loose objects settle on its ceiling instead of its floor', limit: 'the effect stops at the clearly marked chamber boundary', place: 'a room furnished on both the floor and the ceiling' },
  { match: /dream|sleep/i, name: 'Somnograph', device: 'a dream-to-map projector', effect: 'a remembered dream becomes a walkable miniature landscape', limit: 'unremembered details remain blank instead of being invented', place: 'an archive of unfinished dream landscapes' },
  { match: /star|space|moon/i, name: 'Parallax', device: 'a starlight signal receiver', effect: 'minute changes in light produce a patterned musical reply', limit: 'a distant signal still takes time to arrive', place: 'a listening post beyond the city lights' },
];
const CHAOS = ['A single carefully isolated trial reveals the effect.', 'Two linked trials begin influencing one another.', 'Three linked trials trigger a chain reaction; the operator has to disconnect one to stop it.'];
const IMAGINATION = ['The discovery has one focused use.', 'A second use emerges: it also works as a tool for communication.', 'It becomes a small ecosystem of uses: navigation, communication and a new kind of art.'];
const DISTORTION = ['A mechanical demonstration imitates the effect using labeled props; ordinary physics stays intact.', 'Inside the marked test area, one physical convention bends; the surrounding room stays ordinary.', 'The impossible effect becomes a rule throughout the fictional setting, reshaping how its inhabitants live.'];
const TWISTS = ['An overlooked maintenance problem turns out to be its most useful feature.', 'Its supposed failure is a working answer to a different question.', 'The first successful test produces a smaller test chamber asking to run an experiment of its own.'];
export function generateLabExperiments(raw: string, settings: ExperimentSettings, requestedSeed?: number): Possibility[] {
  validateExperimentSettings(settings);
  const text = checkText(raw, 'make-it-weird'), seed = seedOf(requestedSeed), rng = random(seed);
  const topic = TOPICS.find(t => t.match.test(text)) ?? {
    name: short(processContext({ text, mode: 'make-it-weird' }).keywords.slice(0, 3).join(' ') || 'Unclassified', 45),
    device: `a reversible test rig built around “${short(text, 120)}”`, effect: 'an object records the sequence of choices made around it and plays them back as light',
    limit: 'it records choices, not private thoughts or future events', place: 'a workshop with a luminous record of every test',
  };
  const start = Math.floor(rng() * 6);
  return [0, 1, 2].map(i => {
    const mechanism = ['Resonator', 'Exchange', 'Engine', 'Collector', 'Interpreter', 'Relay'][(start + i) % 6]!;
    const title = `${topic.name} ${mechanism}`;
    const method = `${CHAOS[settings.chaos - 1]} ${DISTORTION[settings.distortion - 1]}`;
    const trial = [
      'The direct prototype requires an observer to hold the control, so releasing it stops the demonstration.',
      'The delayed prototype stores a record of the effect and releases its demonstration only when a second operator approves.',
      'The paired prototype divides its controls between two stations; the operators have to compare observations to finish the test.',
    ][i]!;
    const evidence = pick([
      'The notebook shows a repeating gap between the input and its response.',
      'A test performed in silence reveals a signal the first observer missed.',
      'The second observer spots a pattern in the failed attempts, not the successful ones.',
      'An empty control trial produces no effect, making the real response easier to distinguish.',
      'Changing the order of the test changes its timing, but not its established limitation.',
      'The output becomes clearer after the operator restores the original calibration marks.',
    ], rng);
    const observation = `${topic.effect[0]!.toUpperCase()}${topic.effect.slice(1)}. ${trial} ${evidence} ${IMAGINATION[settings.imagination - 1]}`;
    const limitation = `Established limitation: ${topic.limit}.`;
    const twist = `${TWISTS[settings.unexpectedness - 1]} In this trial, ${['the evidence is a warm copper trace', 'the evidence is a repeating light pattern', 'the evidence is a tiny map left on the workbench'][i]}.`;
    const descriptions = {
      invention: `For “${text}”, the apparatus produces ${topic.device}. ${observation} ${limitation}`,
      world: `Beyond the chamber is ${topic.place}, a world built around “${text}”. Here, ${topic.effect}. ${trial} ${evidence} ${IMAGINATION[settings.imagination - 1]} ${limitation}`,
      character: `${title} is the keeper of ${topic.device}, created from “${text}”. Their gift: ${topic.effect}. Their limitation: ${topic.limit}. Their goal is to find someone who can verify the result without repeating their mistake. ${trial} ${evidence}`,
      story: `The scientist begins with “${text}”. At ${topic.place}, ${topic.effect}. ${trial} ${evidence} ${CHAOS[settings.chaos - 1]} The scientist stops, documents the result, and chooses a smaller test rather than ignoring the limit: ${topic.limit}.`,
    };
    const id = `lab-${hash(`${text}:${JSON.stringify(settings)}:${seed}:${i}`).toString(36)}`;
    const description = descriptions[settings.type];
    return {
      id, title, subtitle: `${EXPERIMENT_TYPES.find(t => t.id === settings.type)!.label} · Trial ${i + 1}`,
      description, changed: `${observation} ${DISTORTION[settings.distortion - 1]}`,
      dailyLife: `${observation} People still have to account for the limitation: ${topic.limit}.`,
      society: `Anyone reproducing this fictional experiment receives its method and the recorded limits, not a promise that the machine is real.`,
      technology: `${topic.device}. ${method}`, culture: IMAGINATION[settings.imagination - 1]!,
      economy: `The useful output is ${topic.device}; maintenance must allow for this constraint: ${topic.limit}.`,
      relationships: `The operator and observer compare their records before accepting the outcome.`,
      environment: `${topic.place}. The experiment begins with “${text}”.`, twist,
      features: [method, observation, limitation], questions: ['What would falsify the result?', 'Which limitation is most interesting to explore?'],
      decisions: ['Repeat with one controlled change', 'Keep the limitation and find another use', 'Document the result before scaling up'],
      theme: ['violet', 'teal', 'amber'][i]!, parentIds: [], operation: 'Laboratory experiment',
      score: { diversity: 35 + i * 12, surprise: 15 + settings.unexpectedness * 15 + settings.chaos * 5 },
      originalInput: text, seed: (seed + i) >>> 0, mode: 'make-it-weird', weirdness: settings.chaos,
      experiment: { version: 1, settings: { ...settings }, classification: EXPERIMENT_TYPES.find(t => t.id === settings.type)!.label, method, observation, safetyNote: 'Fictional local simulation. Do not attempt electrical, biological or chemical experiments based on this story.' },
    };
  });
}
export function createLabSession(input: EngineInput, settings: ExperimentSettings, seed = input.seed): ExplorationSession {
  const actualSeed = seedOf(seed);
  const text = checkText(input.text, 'make-it-weird');
  const possibilities = generateLabExperiments(text, settings, actualSeed), now = new Date().toISOString();
  return {
    id: `s-lab-${hash(`${text}:${actualSeed}:${now}`).toString(36)}`, title: text,
    input: { text, mode: 'make-it-weird', seed: actualSeed, weirdness: settings.chaos, lab: { ...settings } },
    possibilities, selectedId: possibilities[0]!.id, history: possibilities.map(p => ({ id: `h-${p.id}`, possibilityId: p.id, action: 'Ran laboratory experiment', timestamp: now })),
    checkpoints: [], favorites: [], createdAt: now, updatedAt: now, uiState: { labSettings: { ...settings }, labPrompt: text },
  };
}
export function addLabRun(session: ExplorationSession, text: string, settings: ExperimentSettings, seed?: number): ExplorationSession {
  if (session.input.mode !== 'make-it-weird') throw new Error('Open the laboratory from Make It Weird.');
  if (session.possibilities.length > 297) throw new Error('This notebook is full. Save it and start a new experiment notebook.');
  const results = generateLabExperiments(text, settings, seed);
  let next = session;
  for (const p of results) {
    if (session.possibilities.some(old => old.id === p.id)) throw new Error('That exact trial is already in your notebook. Run a new variation.');
    next = addToSession(next, p, 'Ran laboratory experiment');
  }
  return { ...next, selectedId: results[0]!.id, uiState: { ...next.uiState, labPrompt: normalizeInput(text), labSettings: { ...settings } } };
}
export function makeExperimentStranger(p: Possibility, requestedSeed?: number): Possibility {
  if (p.mode !== 'make-it-weird') throw new Error('Choose a laboratory discovery to make stranger.');
  const original = p.experiment?.settings ?? { ...DEFAULT_EXPERIMENT_SETTINGS, chaos: p.weirdness };
  if (original.chaos === 3 && original.unexpectedness === 3) throw new Error('This discovery is already at maximum chaos and surprise. Run another trial for a different variant.');
  const settings: ExperimentSettings = { ...original, chaos: Math.min(3, original.chaos + 1) as 1 | 2 | 3, unexpectedness: Math.min(3, original.unexpectedness + 1) as 1 | 2 | 3 };
  const next = generateLabExperiments(p.originalInput, settings, requestedSeed)[1]!;
  return { ...next, title: `${settings.chaos === 3 ? 'Unstable' : 'Bubbling'} ${next.title}`, id: `lab-${hash(`${p.id}:${next.id}`).toString(36)}`, parentIds: [p.id], operation: 'Make it stranger' };
}
const REAGENTS = ['a dinosaur with a pocket power station', 'a cloud that can negotiate', 'a library of self-rewriting books', 'a toaster elected to public office', 'a houseplant that remembers sounds', 'an umbrella for indoor weather', 'a train that delivers dreams', 'a clock with a personal sense of time'];
const CONDITIONS = ['during a citywide blackout', 'inside a room with backward gravity', 'on the first morning of a second moon', 'before the last dream fades', 'while an overly careful robot takes notes', 'at a market where memories are currency'];
export function surpriseExperiment(seed?: number, previous = ''): string {
  const start = seedOf(seed) % (REAGENTS.length * CONDITIONS.length);
  for (let n = 0; n < REAGENTS.length * CONDITIONS.length; n++) {
    const i = (start + n) % (REAGENTS.length * CONDITIONS.length);
    const prompt = `Imagine ${REAGENTS[i % REAGENTS.length]} ${CONDITIONS[Math.floor(i / REAGENTS.length)]}.`;
    if (prompt !== previous) return prompt;
  }
  return REAGENTS[0]!;
}
export const PORTAL_EXAMPLES = [
  'What if the ocean floated above the clouds?', 'What if dinosaurs never went extinct?',
  'What if humans could communicate with stars?', 'What if every dream became a physical place?',
  'What if time moved differently for every person?', 'What if animals built their own civilization?',
  'What if the moon disappeared overnight?', 'What if memories could be traded?',
];
export function portalPremiseFor(p: Possibility): string {
  return short(`What if ${p.originalInput.replace(/^what if\s+/i, '').replace(/[.?!]+$/, '')}? In this reality, ${p.changed}`, 500);
}
function ruleOptions(rules: string[]): WorldRuleChange[] {
  const index = rules.length - 1;
  return [
    { id: 'commons', label: 'Make access a shared right', index, rule: 'Access to essential discoveries is a shared right, with publicly recorded responsibilities.', consequence: 'Neighbors maintain common records and share responsibility for repairs rather than reserving access for a single gatekeeper.' },
    { id: 'reversible', label: 'Make every new policy reversible', index, rule: 'Every new community policy must include a review date and a way to reverse it.', consequence: 'Residents run small trials and preserve evidence so a later review can actually change the decision.' },
    { id: 'apprentices', label: 'Let apprentices lead each new trial', index, rule: 'Every new trial is led by an apprentice with an experienced observer responsible for safety.', consequence: 'The next expedition pairs an apprentice’s questions with an observer’s practical knowledge; neither can quietly overrule the record.' },
  ].filter(option => option.rule !== rules[index]);
}
function makeWorld(p: Possibility, index: number, curated: boolean): PortalWorld {
  const profile = curated ? WORLD_PROFILES.find(w => w.match.test(p.originalInput)) : undefined;
  const policies = ['Communities share the work of maintaining essential routes and records.', 'A powerful guild controls access, and residents debate its responsibilities.', 'Neighborhoods test different local arrangements and compare their results.'];
  const rules = profile ? [...profile.rules, policies[index % 3]!] : [p.changed, 'Residents keep a record of changes and their consequences.', policies[index % 3]!];
  return {
    version: 1, profile: profile?.key ?? (curated ? 'unmapped' : 'legacy'),
    name: profile?.names[index % 3] ?? p.title, premise: p.originalInput,
    description: profile?.description ?? p.description, rules,
    life: profile ? `${profile.life} ${policies[index % 3]}` : p.dailyLife,
    surprise: profile?.surprise ?? p.twist, story: profile?.story ?? `${p.environment}\n\n${p.dailyLife}\n\n${p.relationships}`,
    discoveries: [], ruleChanges: ruleOptions(rules),
  };
}
export function getPortalWorld(p: Possibility): PortalWorld {
  return p.portalWorld ?? makeWorld(p, 0, false);
}
export function createPortalSession(input: EngineInput): ExplorationSession {
  if (input.mode !== 'what-if') throw new Error('Open this portal from What If.');
  const session = createSession(input);
  const possibilities = session.possibilities.map((p, i) => {
    const world = makeWorld(p, i, true);
    if (world.profile === 'unmapped') return { ...p, portalWorld: world };
    return {
      ...p, title: world.name, subtitle: ['A shared frontier', 'A contested frontier', 'An experimental frontier'][i]!,
      description: world.description, changed: world.rules[0]!, dailyLife: world.life,
      society: world.rules[3]!, technology: world.rules[2]!, culture: world.surprise,
      economy: `${world.life} The work of maintaining this arrangement cannot be skipped.`,
      relationships: world.story, environment: world.description, twist: world.surprise,
      features: world.rules, questions: ['Who maintains this arrangement?', 'What does a newcomer need to learn?', 'Which assumption is worth testing?'],
      decisions: ['Protect the shared routes and records', 'Test a reversible local change', 'Listen to a resident before deciding'],
      portalWorld: world,
    };
  });
  return { ...session, possibilities, selectedId: possibilities[0]!.id };
}
export function discoverInWorld(p: Possibility, kind: DiscoveryKind, seed?: number): Possibility {
  if (p.mode !== 'what-if') throw new Error('Enter a What If world before exploring it.');
  if (!['location', 'character', 'secret'].includes(kind)) throw new Error('Choose a location, character or secret.');
  const world = getPortalWorld(p);
  if (world.discoveries.length >= 60) throw new Error('This world has sixty discoveries. Save it or branch a rule to begin another expedition.');
  const n = world.discoveries.filter(d => d.kind === kind).length, rng = random(seedOf(seed));
  const profile = WORLD_PROFILES.find(w => w.key === world.profile);
  const options = profile ? kind === 'location' ? profile.locations : kind === 'character' ? profile.characters : profile.secrets : [
    kind === 'location' ? ['The Local Observatory', p.environment] : kind === 'character' ? ['A resident who keeps the records', p.relationships] : ['A neglected consequence', p.twist],
    kind === 'location' ? ['The Everyday Quarter', p.dailyLife] : kind === 'character' ? ['A caretaker of the new arrangement', p.society] : ['A practical limitation', p.technology],
  ];
  const [baseTitle, detail] = options[n % options.length]!;
  const title = n < options.length ? baseTitle! : `${baseTitle} · ${kind === 'location' ? 'District' : kind === 'character' ? 'Encounter' : 'Record'} ${Math.floor(n / options.length) + 1}`;
  const lastPlace = [...world.discoveries].reverse().find(d => d.kind === 'location');
  const context = kind !== 'location' && lastPlace ? `At ${lastPlace.title}, ` : '';
  const observation = pick(['You compare the new evidence with the expedition record.', 'You ask what would happen if this arrangement failed.', 'You record who maintains this place and what it needs.'], rng);
  const discovery = {
    id: `d-${hash(`${p.id}:${kind}:${world.discoveries.length}:${seedOf(seed ?? p.seed)}`).toString(36)}`, kind, title,
    body: `${context}${detail}\n\n${observation} The governing condition remains: ${world.rules[0]}\n\nCurrent community rule: ${world.rules.at(-1)}`,
    ruleSnapshot: [...world.rules],
  };
  return { ...p, portalWorld: { ...world, discoveries: [...world.discoveries, discovery] } };
}
export function recordWorldDiscovery(session: ExplorationSession, worldId: string, kind: DiscoveryKind, seed?: number): ExplorationSession {
  const current = session.possibilities.find(p => p.id === worldId);
  if (!current) throw new Error('That world is no longer in this project.');
  const next = discoverInWorld(current, kind, seed);
  const updated = addToSession(session, next, `Discovered ${kind}`);
  return {
    ...updated,
    possibilities: session.possibilities.map(p => p.id === worldId ? next : p),
    uiState: { ...updated.uiState, activeDiscoveryId: next.portalWorld!.discoveries.at(-1)!.id },
  };
}
export function changePortalRule(p: Possibility, changeId: string, seed?: number): Possibility {
  if (p.mode !== 'what-if') throw new Error('Choose a What If world before changing a rule.');
  const world = getPortalWorld(p), option = world.ruleChanges.find(c => c.id === changeId);
  if (!option || option.index < 1 || option.index >= world.rules.length) throw new Error('Choose one of this world’s supported rule changes.');
  const rules = [...world.rules], before = rules[option.index]!;
  if (before === option.rule) throw new Error('That rule is already active.');
  rules[option.index] = option.rule;
  const name = `${short(world.name.split(' — ')[0]!, 100)} — ${option.label}`;
  const nextWorld: PortalWorld = {
    ...world, name, rules, description: `${rules[0]} One community rule has changed: ${option.rule}`,
    life: option.consequence, surprise: `The physical premise still holds. The changed rule affects who acts and how they share responsibility.`,
    story: `The next morning begins under a new agreement: ${option.rule} ${option.consequence} Residents keep the earlier world's records so the two arrangements can be compared.`,
    discoveries: [], ruleChanges: ruleOptions(rules), lineage: { parentId: p.id, before, after: option.rule },
  };
  return {
    ...p, id: `r-${hash(`${p.id}:${changeId}:${seedOf(seed)}`).toString(36)}`, title: name, parentIds: [p.id],
    description: nextWorld.description, changed: rules.join('\n'), dailyLife: nextWorld.life, society: option.rule,
    relationships: nextWorld.story, twist: nextWorld.surprise, features: rules, operation: `Changed one rule: ${option.label}`,
    portalWorld: nextWorld,
  };
}
