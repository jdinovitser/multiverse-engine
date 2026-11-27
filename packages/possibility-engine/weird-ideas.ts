import type { EngineContext, EngineInput, Possibility } from './types';
import { hash, pick, random } from './random';

type Idea = readonly [name: string, behavior: string];
interface ObjectIdeas { match: RegExp; subject: string; use: string; levels: readonly Idea[][] }
const OBJECTS: ObjectIdeas[] = [
  {
    match: /\bumbrella\b/i, subject: 'umbrella', use: 'keep you dry',
    levels: [
      [['The Dry-Pocket Umbrella', 'An umbrella with a waterproof pocket inside the canopy keeps your phone dry while you check a map.'], ['The Shared Umbrella', 'An umbrella with two sliding handles lets two people adjust how much shelter each person gets.'], ['The Night-Light Umbrella', 'An umbrella with reflective ribs and a tiny handle light makes puddles easier to see after dark.']],
      [['The Walking Umbrella', 'An umbrella grows two little legs and follows you home, holding its canopy above your head.'], ['The Compliment Umbrella', 'An umbrella opens only after you say something nice about the weather, then cheers every puddle you step over.'], ['The Rain-DJ Umbrella', 'An umbrella turns raindrops into drum beats; tilt the handle to change the song.']],
      [['The Rain-Pause Umbrella', 'An umbrella freezes raindrops in midair so you can walk between them; they fall again after you pass.'], ['The Pocket-Cloud Umbrella', 'An umbrella stores a whole raincloud inside its handle and releases a tiny shower whenever your plants need water.'], ['The Upside-Down Umbrella', 'An umbrella makes rain fall upward inside its canopy, returning every drop to its cloud.']],
    ],
  },
  {
    match: /\b(mug|cup)\b/i, subject: 'mug', use: 'hold your drink',
    levels: [
      [['The Biscuit-Pocket Mug', 'A mug has a little dry shelf in its handle that keeps one biscuit ready for your next sip.'], ['The Sip-Timer Mug', 'A mug has a rotating reminder ring that you move after each sip, helping you notice when your drink is getting cold.'], ['The Mood-Label Mug', 'A mug has a reusable label for your morning mood, so coworkers know whether to chat or bring more coffee.']],
      [['The Watchful Mug', 'A mug opens one enormous eye whenever your coffee gets cold and stares at you until you take a sip.'], ['The Pep-Talk Mug', 'A mug gives an increasingly dramatic pep talk each time you refill it, even if you are only making tea.'], ['The Walking Mug', 'A mug toddles away from the edge of your desk and parks itself safely on its coaster.']],
      [['The Bottomless Mug', 'A mug refills itself with the drink you are remembering, but only while you can describe its taste.'], ['The Tomorrow Mug', 'A mug lets you borrow one sip of tomorrow’s energy; tomorrow it insists on a nap as repayment.'], ['The Weather Mug', 'A mug contains a tiny weather system: stir clockwise for sunshine and backward for a miniature marshmallow blizzard.']],
    ],
  },
  {
    match: /\b(plant|houseplant|succulent|cactus)\b/i, subject: 'houseplant', use: 'grow in your home',
    levels: [
      [['The Thirst-Flag Houseplant', 'A houseplant’s pot raises a small mechanical flag when its water reservoir is almost empty.'], ['The Turning Houseplant', 'A houseplant sits on a marked turntable so you can give every leaf its turn in the sunlight.'], ['The Neighborly Houseplant', 'A houseplant’s pot has a removable seedling cup, making it easy to give a little plant to a friend.']],
      [['The Clock-Leaf Houseplant', 'A houseplant grows leaves shaped like clocks; each leaf insists it is time for a different snack.'], ['The Applause Houseplant', 'A houseplant claps its leaves when you water it and gives a standing ovation for fresh compost.'], ['The Sun-Chasing Houseplant', 'A houseplant shuffles its pot across the windowsill to follow the best patch of sunlight.']],
      [['The Tuesday Houseplant', 'A houseplant grows a fresh Tuesday on each branch; pick a leaf to retry a small part of your week.'], ['The Pocket-Forest Houseplant', 'A houseplant contains a full-sized forest between its leaves, complete with hikers asking for directions.'], ['The Moonlight Houseplant', 'A houseplant grows tiny moons instead of flowers and lends them out as bedside lights.']],
    ],
  },
  {
    match: /\bprinter\b/i, subject: 'printer', use: 'print your documents',
    levels: [
      [['The Scrap-Saver Printer', 'A printer sorts partly used sheets into a separate tray for drafts, so you can reuse the blank sides.'], ['The Checklist Printer', 'A printer adds an optional tear-off checklist beside a recipe or set of instructions.'], ['The Quiet-Time Printer', 'A printer has a visible do-not-disturb timer and waits until your meeting ends before printing.']],
      [['The Paper-Plane Printer', 'A printer folds each finished page into a paper plane and launches it gently toward your desk.'], ['The Honest Printer', 'A printer reads its own error messages aloud, admits they make no sense, and asks politely for one sheet of paper.'], ['The Compliment Printer', 'A printer adds a removable note praising one oddly specific thing about your document.']],
      [['The Weather Printer', 'A printer turns weather forecasts into actual weather: print “sunny” and a tiny sun floats out of the tray.'], ['The Tomorrow Printer', 'A printer produces tomorrow’s shopping list, including one mysterious item your future self refuses to explain.'], ['The Solid Printer', 'A printer prints real sandwiches from lunch menus, but eats the last bite as its service fee.']],
    ],
  },
];

const subjectFor = (text: string) => text.replace(/^(?:(?:please\s+)?(?:make|create|design|build|plan|open|invent)\s+)?(?:an?\s+|the\s+)?/i, '').replace(/[.!?]+$/, '').trim().slice(0, 90) || 'object';
const titleCase = (text: string) => text.replace(/\b\w/g, c => c.toUpperCase());

export function hasObjectIdeas(text: string): boolean { return OBJECTS.some(o => o.match.test(text)); }

function fallback(text: string): ObjectIdeas {
  const subject = subjectFor(text), name = titleCase(subject);
  return {
    match: /$^/, subject, use: `keep the familiar purpose of “${text}”`,
    levels: [
      [[`The Pocket-Sized ${name}`, `A compact version of “${text}” folds down to fit in a pocket and unfolds when you need it.`], [`The Shareable ${name}`, `A version of “${text}” splits into two useful halves, so you can lend one half to a friend.`], [`The Secret-Compartment ${name}`, `A version of “${text}” has a hidden compartment for a handwritten note or a tiny useful tool.`]],
      [[`The Talking ${name}`, `A talking version of “${text}” narrates what you are doing in the voice of an overexcited sports commentator.`], [`The Wandering ${name}`, `A version of “${text}” grows little legs and wanders off whenever it wants a break.`], [`The Moody ${name}`, `A version of “${text}” changes color with its mood and demands a compliment before cooperating.`]],
      [[`The Time-Traveling ${name}`, `A version of “${text}” can jump five minutes into the future, but always comes back with an extremely unhelpful souvenir.`], [`The Cloud-Sized ${name}`, `A version of “${text}” grows to the size of a cloud when you whistle and shrinks when you apologize.`], [`The Dreaming ${name}`, `A version of “${text}” dreams up a tiny copy of itself each night; each copy has a different opinion about its job.`]],
    ],
  };
}

export function generateWeirdIdeas(input: EngineInput, context: EngineContext, seed: number, makeBase: (index: number) => Possibility): Possibility[] {
  const profile = OBJECTS.find(o => o.match.test(input.text)) ?? fallback(input.text);
  const level = input.weirdness ?? 2, rng = random(seed);
  return profile.levels[level - 1]!.map(([title, behavior], i) => {
    const p = makeBase(i);
    const catchText = pick([
      `It works best when you give your ${profile.subject} a ridiculous name.`,
      `Your ${profile.subject} insists on taking a short break at exactly the wrong moment.`,
      `Once a day, your ${profile.subject} does its job a little too enthusiastically.`,
    ], rng);
    const feasibility = level === 1
      ? 'A playful product concept that could be tested with a simple handmade prototype.'
      : level === 2 ? 'A fictional invention with one impossible behavior, imagined for fun.'
      : 'Deliberately impossible: the fun comes from breaking the rules of physics.';
    return {
      ...p, title, subtitle: `${level === 1 ? 'A small, useful twist' : level === 2 ? 'An unexpected fictional invention' : 'An impossible invention'} based on your ${profile.subject}.`, description: behavior, changed: `“${input.text}” becomes ${title}. ${behavior}`,
      dailyLife: `You still use the ${profile.subject} to ${profile.use}, but now: ${behavior}`,
      society: `The owner decides when to use the extra feature of the ${profile.subject}; other people can still use an ordinary version.`,
      technology: feasibility, culture: `Give the ${profile.subject} a name and invent a small routine around its new behavior.`,
      economy: level === 1 ? 'Try a one-day pilot with a cardboard model before spending money on a prototype.' : 'This is an imaginary invention, not a product for sale or an engineering promise.',
      relationships: `The ${profile.subject} gives its owner a funny story to share without requiring anyone else to participate.`,
      environment: `Keep the ordinary ${profile.subject} repairable; imagine the extra feature as removable rather than disposable.`,
      twist: catchText, features: [behavior, feasibility, `Starting object: ${input.text}`],
      questions: [`When would you use this ${profile.subject}?`, 'Which part would you change first?'],
      decisions: ['Make it more useful', 'Make it stranger', 'Try a different version'],
      score: { diversity: 0, surprise: 20 + level * 20 + Math.floor(rng() * 12) },
      ...(context.constraints.length ? { description: `${behavior} Your requested boundaries: ${context.constraints.join('; ')}. These are prompts for this concept, not verified guarantees.` } : {}),
    };
  });
}

export function varyWeirdIdea(p: Possibility, operation: string, seed: number): Possibility {
  const op = operation.toLowerCase().trim(), rng = random(seed);
  const subject = OBJECTS.find(o => o.match.test(p.originalInput))?.subject ?? subjectFor(p.originalInput);
  let label: string, change: string;
  let level = p.weirdness;
  if (/practical|useful|ground|realistic/.test(op)) {
    label = 'Useful version'; level = 1;
    change = `Keep the recognizable ${subject}, but replace the impossible behavior with a simple manual control, a visible indicator, or a removable attachment. Try a one-day pilot with a cardboard model to check whether it actually helps.`;
  } else if (/tiny|small|mini|pocket/.test(op)) {
    label = 'Pocket-sized version'; change = `Shrink the ${subject} until it fits in a coat pocket. Its main feature stays the same, but you operate it with one fingertip.`;
  } else if (/giant|huge|bigger|enormous/.test(op)) {
    label = 'Giant version'; change = `Make the ${subject} as large as a house. Keep its main behavior, but give it a control panel people can reach from the ground.`;
  } else if (/fly|flying|float/.test(op)) {
    label = 'Flying version'; level = Math.max(2, level) as 2 | 3;
    change = `Give the ${subject} tiny wings so it can hover beside its owner. It lands when you say its name.`;
  } else if (/stranger|unhinged/.test(op)) {
    label = 'Even stranger'; level = 3;
    change = `The ${subject} can now rewind its last action by ten seconds. Each rewind makes it ten percent smaller until it rests overnight.`;
  } else if (/flip|reverse|opposite/.test(op)) {
    label = 'Opposite version';
    change = `Reverse who is in charge: the ${subject} decides when to use its special feature, and its owner must ask politely instead of pressing a button.`;
  } else if (/character/.test(op)) {
    label = 'A personality of its own';
    change = `Give the ${subject} the personality of an overly serious librarian. It explains its own rules and shushes anyone who interrupts it while it is working.`;
  } else if (/world|setting/.test(op)) {
    label = 'Underwater version';
    change = `Move the ${subject} underwater. Its controls become easy-to-grip fins, its usual sounds become bubbles, and its main feature must work for a diver.`;
  } else if (/twist|surprise|mutate/.test(op)) {
    label = 'A new surprise';
    change = pick([
      `The ${subject} only activates when someone hums its favorite song; it changes that song every Monday.`,
      `The ${subject} gives its owner a tiny receipt after every use, rating how politely it was treated.`,
      `The ${subject} announces a completely unnecessary achievement every time its main feature works.`,
    ], rng);
  } else {
    throw new Error('This built-in generator supports changes such as “make it tiny”, “make it giant”, “make it fly”, or “make it practical”. Try one of those or choose a change button.');
  }
  return {
    ...p, id: `m-${hash(`${p.id}:${operation}:${seed}`).toString(36)}`, seed,
    title: `${label}: ${p.title.replace(/^[^:]+: /, '').slice(0, 90)}`,
    subtitle: change, description: `${p.description.split('\n\n')[0]}\n\nChange: ${change}`,
    changed: change, features: [change, ...p.features.slice(0, 3)],
    parentIds: [p.id], operation, weirdness: level,
    technology: level === 1 ? 'Use a handmade model and simple manual controls. No advanced technology is necessary.' : p.technology,
    twist: `The new feature has a trade-off: ${level === 1 ? 'it is less magical, but easier to use and repair.' : `your ${subject} needs a short rest after each use.`}`,
    score: { diversity: p.score.diversity, surprise: level === 1 ? 35 : Math.min(100, p.score.surprise + 8) },
  };
}

export function combineWeirdIdeas(first: Possibility, second: Possibility, seed: number): Possibility {
  const a = first.features[0]!, b = second.features[1] ?? second.features[0]!;
  const behaviorB = second.features[0]!;
  const change = `Keep this feature from “${first.title}”: ${a} Add this from “${second.title}”: ${behaviorB} Use the second feature to decide when the first one activates.`;
  return {
    ...first, id: `c-${hash(`${first.id}:${second.id}:${seed}`).toString(36)}`, seed,
    title: `${first.title.slice(0, 55)} + ${second.title.slice(0, 55)}`,
    subtitle: 'Two of your chosen features in one invention.', description: change,
    originalInput: first.originalInput === second.originalInput ? first.originalInput : `${first.originalInput} + ${second.originalInput}`,
    changed: `${change} Second idea’s design note: ${b}`,
    features: [a, behaviorB, `Use the second feature to trigger the first. ${b}`],
    parentIds: [first.id, second.id], operation: 'Combine two',
    twist: 'The two features share one control, so you have to decide which one takes priority.',
    questions: ['Which feature should activate first?', 'Would this be better as one invention or two separate ones?'],
    weirdness: Math.max(first.weirdness, second.weirdness) as 1 | 2 | 3,
    score: { diversity: Math.round((first.score.diversity + second.score.diversity) / 2), surprise: Math.min(100, Math.max(first.score.surprise, second.score.surprise) + 7) },
  };
}
