export interface WorldProfile {
  key: string;
  match: RegExp;
  names: [string, string, string];
  description: string;
  rules: [string, string, string];
  life: string;
  surprise: string;
  story: string;
  locations: [string, string][];
  characters: [string, string][];
  secrets: [string, string][];
}

// Authored speculative settings, not factual predictions or open-ended AI.
// Match the actual change, not just a noun ("floating ocean" is not "no ocean").
export const WORLD_PROFILES: WorldProfile[] = [
  {
    key: 'sky-ocean', match: /(?=.*(?:ocean|sea|water))(?=.*(?:float|above|sky|cloud|suspend))/i,
    names: ['The Hanging Sea', 'The Undertide Cities', 'Archipelago of Rain'],
    description: 'An unbroken ocean hangs above the cloud line. Sunlight passes through moving shoals before reaching the towns beneath it.',
    rules: ['The ocean remains suspended above the clouds; it has not disappeared.', 'Freshwater falls in predictable rain corridors beneath the sea.', 'People reach the water in buoyant sailing lifts, not by walking upward.'],
    life: 'Rain cartographers mark safe streets, divers commute upward, and roof gardens are planted according to the shadows of migrating whales.',
    surprise: 'Whales cast moving islands of shade. A whole traveling market follows one particularly punctual whale.',
    story: 'At breakfast, Iona checks the ceiling of the sky. A whale eclipses the sun; that means the market is arriving. She folds a rain cape, boards a sailing lift, and rises toward a harbor whose mooring ropes hang down instead of up.',
    locations: [['The Inverted Harbor', 'Sailing lifts dock beneath the ocean. Crews unload salt-cured fruit through hanging hatches.'], ['The Rainline Gardens', 'Gardeners move narrow beds along reliable rain corridors and shelter seedlings when a shoal darkens the sky.'], ['Whaleshadow Market', 'Awning carts follow a whale’s shade across the plain; merchants keep one eye on the sky while counting change.']],
    characters: [['Iona, the rain cartographer', 'She maps safe paths beneath shifting currents and carries a waterproof atlas full of roof gardens.'], ['Orlo, a lift keeper', 'He checks buoyant rigging before anyone boards the ascent to the suspended sea.'], ['Miri, a sky diver', 'She repairs the underside of floating docks and reads currents by watching suspended sand.']],
    secrets: [['The harbor bells', 'The bells sound before a current changes because their ropes transmit pressure from the water above.'], ['A missing rain corridor', 'An abandoned garden still thrives: its caretaker harvests condensation from the cold lift cables.'], ['The whale’s appointment', 'The market’s punctual whale is following a feeding route, not a human timetable; the merchants learned its schedule.']],
  },
  {
    key: 'dinosaurs', match: /(?=.*dinosaur)(?=.*(?:never|surviv|extinct|still|civil))/i,
    names: ['The Long Cretaceous', 'Fernlight Republic', 'The Great Footstep Cities'],
    description: 'Dinosaurs survived alongside people. Cities grew around migration routes instead of paving over them.',
    rules: ['Dinosaurs remain living animals, not resurrected museum exhibits.', 'Migration corridors stay open through populated regions.', 'Citizens use vibration signals to keep people and large animals apart.'],
    life: 'Schools close for the great crossings. Neighborhoods share elevated footbridges, and produce deliveries wait behind herds rather than traffic lights.',
    surprise: 'The quietest street in the capital is lined with enormous hollow drums: their deep signals keep the animals calm.',
    story: 'The school bell rings twice. Mara sets her lesson aside and opens the migration bridge. Below, a herd crosses the avenue, fern fronds caught on their backs. Her smallest student recognizes an animal they measured last spring.',
    locations: [['The Migration Arcade', 'Shops open above a broad crossing whose floor records decades of footprints.'], ['Fernlight Station', 'Elevated platforms let commuters wait safely while herds pass beneath the railway.'], ['The Low Drum Square', 'Keepers use deep vibrations to announce a crossing long before the animals reach the city.']],
    characters: [['Mara, the corridor keeper', 'She maintains bridges and teaches children how to read the migration calendar.'], ['Tavi, a footprint archivist', 'He identifies familiar herds by the tracks they leave in the crossing clay.'], ['Sol, a veterinary apprentice', 'She carries bandages on a bicycle built to clear low fern beds.']],
    secrets: [['The abandoned avenue', 'It was not destroyed; residents deliberately left it unbuilt after discovering a nesting ground.'], ['A familiar footprint', 'A young animal has returned along the same route its parent used, revealing how crossings are learned.'], ['The silent alarm', 'A loose bridge support changes the vibration signal; a keeper notices the animals hesitating before anyone hears a fault.']],
  },
  {
    key: 'stars', match: /(?=.*star)(?=.*(?:communic|talk|speak|hear|language|listen))/i,
    names: ['The Listening Constellations', 'The Long Reply', 'The Observatory of Neighbors'],
    description: 'Starlight carries language. People can listen and answer, but a conversation still crosses the enormous distances between stars.',
    rules: ['Stars communicate through patterns in their emitted light.', 'Messages travel at the speed of light, so distant replies take generations.', 'Observatories preserve unfinished conversations for the next listeners.'],
    life: 'Families inherit questions instead of expecting instant answers. Astronomers work with translators, archivists and gardeners who maintain observatory courtyards.',
    surprise: 'The oldest unanswered message is a recipe. Nobody knows what a star means by “a little warm.”',
    story: 'Leah arrives for the night shift with a letter her grandmother wrote. The telescope finds the agreed pulse. A reply has arrived at last—not an answer to Leah’s question, but to a joke told before she was born.',
    locations: [['The Reply Observatory', 'A rotating team records light patterns and attaches each reply to the generation that asked its question.'], ['The Courtyard of Questions', 'Weatherproof plaques preserve conversations waiting for their next message.'], ['The Translation Vault', 'Archivists compare old pulse records with new ones, careful not to mistake a flare for a word.']],
    characters: [['Leah, a night listener', 'She tends a conversation begun by her grandmother and refuses to rush a translation.'], ['Aren, a pulse archivist', 'He maintains a calendar that measures correspondence in decades.'], ['Nim, an apprentice translator', 'They label every uncertain word rather than pretending the whole message is understood.']],
    secrets: [['The repeated greeting', 'Several observatories recorded the same greeting because they were listening to the same star, not a chorus of different speakers.'], ['A note between generations', 'An archivist left pronunciation guesses in the margin so the next listener would not have to start again.'], ['The missing syllable', 'A cloud obscured part of a reply; a second telescope preserved the interval that completes it.']],
  },
  {
    key: 'dreams', match: /(?=.*dream)(?=.*(?:place|physical|real|land|become|built))/i,
    names: ['The Sleep Atlas', 'The Country Behind the Pillow', 'The Unfinished District'],
    description: 'Dreams leave behind physical places. A room dreamed at night can be visited in daylight, although its impossible geometry remains.',
    rules: ['Dreamed places become physically accessible after their dreamer wakes.', 'A place retains the geometry of the dream that created it.', 'Cartographers mark the boundary between waking streets and dream terrain.'],
    life: 'Surveyors carry chalk, neighborhoods hire dream guides, and houses sometimes gain a corridor their architect never drew.',
    surprise: 'A recurring dream has become the most dependable bus station in the city.',
    story: 'Jun finds a new door beside the bakery. Beyond it lies the staircase from last night, going sideways past a rain-soaked classroom. A surveyor is already there, labeling the landing before anyone tries to deliver the mail.',
    locations: [['The Sideways Stair', 'A handrail follows the dream’s sideways steps; guides mark which landings return to the waking street.'], ['The Recurring Terminal', 'Passengers meet in a station dreamed so often that its platform has become a familiar landmark.'], ['The Unfinished Orchard', 'Trees end where the dreamer woke, and gardeners tend the last fully formed branches.']],
    characters: [['Jun, a boundary surveyor', 'They map new dream doors and carry a spool of thread back to the waking street.'], ['Esme, a dream guide', 'She knows how to describe a place without assuming its stairs obey ordinary geometry.'], ['Pell, a terminal porter', 'He helps passengers identify the recurring platform instead of boarding a stranger’s unfinished dream.']],
    secrets: [['The unpainted door', 'Two neighbors dreamed the same classroom after reading the same old photograph; their doors enter it from different sides.'], ['The dependable station', 'Its stability comes from a recurring dream, not from city engineers secretly controlling sleep.'], ['A map without north', 'The orchard is navigated by remembered sounds; compass directions were never part of its dream.']],
  },
  {
    key: 'personal-time', match: /(?=.*time)(?=.*(?:different|person|each|everyone|own|individual))/i,
    names: ['The Uneven Hour', 'The Patient City', 'The Clock Exchange'],
    description: 'Each person experiences time at their own rate. Shared life depends on translating durations instead of assuming everyone has the same hour.',
    rules: ['Personal time runs at different rates for different people.', 'A shared reference clock records appointments without changing anyone’s personal rate.', 'Schedules state both reference time and the personal duration expected.'],
    life: 'Friends negotiate the length of a conversation. Bakers label ovens in reference minutes, and workplaces provide patient handoff rooms.',
    surprise: 'A five-minute café has twelve different menus, depending on whose five minutes you mean.',
    story: 'Rin reaches the café at the agreed reference minute. Her friend has spent a personal afternoon waiting, but only three shared minutes have passed. They order a conversation from the menu and agree on its length before the tea arrives.',
    locations: [['The Reference Tower', 'Public clocks show the common timestamp while nearby notices translate it into local personal schedules.'], ['The Handoff Rooms', 'Workers leave detailed records so colleagues with different rates can continue the same task.'], ['The Five-Minute Café', 'Menus make the expected length of each visit explicit before guests sit down.']],
    characters: [['Rin, an appointment translator', 'She helps families agree on shared moments without calling anyone’s personal clock wrong.'], ['Bo, a patient baker', 'He times bread by the reference clock and labels every batch clearly.'], ['Tess, a handoff librarian', 'They preserve the context of a task when its collaborators experience different working days.']],
    secrets: [['The apparently late train', 'The timetable was printed in personal minutes without a reference conversion; the train itself kept its schedule.'], ['A friendship’s ledger', 'Two friends record moments rather than elapsed hours so neither mistakes a short shared visit for neglect.'], ['The extra-long recipe', 'Its author included cooling time in reference minutes, making it reproducible across different personal rates.']],
  },
  {
    key: 'animal-cities', match: /(?=.*animal)(?=.*(?:civil|build|societ|cities|city))/i,
    names: ['The Many-Pawed Republic', 'The Burrow Concourse', 'The Canopy Accord'],
    description: 'Animals built their own civilizations. Streets, homes and public meetings accommodate different bodies instead of assuming everything walks on two legs.',
    rules: ['Animal communities build and govern their own settlements.', 'Public routes include ground, burrow, water and canopy access.', 'Shared signals translate needs between species without making their senses identical.'],
    life: 'Otters maintain water lanes, owls schedule night meetings, and builders leave scent markers beside written signs.',
    surprise: 'The loudest debate in parliament happens entirely through scent, so the public gallery needs a translator.',
    story: 'A young badger arrives at the concourse by tunnel. Above, squirrels carry a repair petition through the canopy. At the water steps, an otter interpreter brings both requests to the same council table.',
    locations: [['The Burrow Concourse', 'Tunnel entrances connect with shaded ground paths and an accessible water landing.'], ['The Canopy Workshop', 'Builders repair bridges while ground teams test the falling-load zones below.'], ['The Water Steps', 'Floating platforms let swimming and walking delegates meet at one height.']],
    characters: [['Asha, an otter interpreter', 'She translates water-lane signals for neighbors whose bodies sense the city differently.'], ['Brindle, a badger surveyor', 'He checks the space beneath new foundations before construction begins.'], ['Fenn, a squirrel repairer', 'They carry lightweight tools along the canopy routes.']],
    secrets: [['The empty council seat', 'It belongs to a nocturnal delegate; the council records a second session instead of excluding them.'], ['A sign without letters', 'It is a scent-based warning for residents who cannot see the painted marker.'], ['The delayed bridge', 'The builders changed its route to preserve a burrow already serving an entire neighborhood.']],
  },
  {
    key: 'missing-moon', match: /(?=.*moon)(?=.*(?:disappear|vanish|gone|lost|without|removed))/i,
    names: ['The Moonless Coast', 'The Unlit Calendar', 'The Last Lunar Almanac'],
    description: 'The Moon vanished overnight. People investigate the changed night and tides rather than inventing a replacement explanation they cannot verify.',
    rules: ['The Moon is absent from the sky.', 'Sun-driven tides still exist; the oceans have not vanished.', 'Communities revise navigation and calendars using observations of the changed sky.'],
    life: 'Coastal crews take fresh measurements, astronomers compare records, and festivals decide how to remember a light nobody can point to anymore.',
    surprise: 'The first popular new profession is not moon hunting. It is relabeling all the clocks, calendars and boats named after lunar phases.',
    story: 'At dawn, Neri walks the harbor steps with yesterday’s tide chart. The waterline no longer matches its penciled prediction. She marks the new measurement, leaves the old one legible, and asks the next crew to do the same.',
    locations: [['The Measuring Steps', 'Harbor crews keep old and new tide marks side by side instead of erasing the evidence.'], ['The Dark-Sky Terrace', 'Observers compare star records beneath a night no longer lit by the Moon.'], ['The Almanac Room', 'Calendar makers annotate uncertainty while communities agree on replacement dates.']],
    characters: [['Neri, a harbor recorder', 'She separates fresh measurements from guesses about what caused the disappearance.'], ['Vale, a calendar maker', 'He preserves the old lunar dates alongside the community’s new reference calendar.'], ['Ona, a night navigator', 'They teach routes using the remaining sky rather than pretending moonlight is still available.']],
    secrets: [['An old margin note', 'A rarely used harbor record distinguishes the solar tide from the lunar contribution, helping crews interpret the change.'], ['The renamed festival', 'Residents keep the gathering for its relationships even though its original sky marker has gone.'], ['A preserved chart', 'The apparently obsolete chart becomes useful evidence precisely because nobody updated it after the disappearance.']],
  },
  {
    key: 'memory-market', match: /(?=.*memor)(?=.*(?:trad|sell|buy|market|exchang))/i,
    names: ['The Recollection Exchange', 'The Borrowed Afternoon', 'The Market of First Times'],
    description: 'Memories can be traded as lived experiences. Their ownership and authenticity matter as much as their vividness.',
    rules: ['A traded memory can be experienced by someone who did not live it.', 'Every transfer records whose experience it originally was.', 'Memory markets provide a cooling-off period before a trade becomes final.'],
    life: 'Brokers verify provenance, families negotiate which recollections remain private, and museums offer borrowed afternoons rather than only photographs.',
    surprise: 'The most valuable memory on one stall is the feeling of successfully finding a lost sock. Its buyer has had a very difficult week.',
    story: 'Sera tries a borrowed memory of rain on a childhood roof. Before accepting, she checks the owner’s name and the return window. Outside, ordinary rain begins, and for a moment she has to distinguish her own afternoon from the one on loan.',
    locations: [['The Provenance Arcade', 'Brokers trace a recollection’s original owner before offering a preview.'], ['The Return Window', 'A quiet room lets buyers decide whether to keep a borrowed experience before the cooling-off period ends.'], ['The Everyday Museum', 'Visitors borrow short, ordinary moments whose context is carefully recorded.']],
    characters: [['Sera, a provenance clerk', 'She asks whose memory a customer is about to experience before discussing its price.'], ['Moss, a return-window keeper', 'He helps visitors distinguish the feelings they borrowed from their own present choices.'], ['Iri, a museum curator', 'They collect small, well-documented experiences rather than pretending every vivid memory is authentic.']],
    secrets: [['The spectacular counterfeit', 'Its sunsets are convincing, but the original owner cannot be identified; provenance matters more than spectacle.'], ['The ordinary treasure', 'A familiar household moment is precious because its owner’s home no longer exists.'], ['A loan mistaken for a life', 'A broker’s missing label caused the confusion; restoring the source record makes the memory’s origin clear.']],
  },
  {
    key: 'living-clouds', match: /(?=.*cloud)(?=.*(?:alive|liv|sentient|think|feel|speak))/i,
    names: ['The Weather With Opinions', 'The Cloud Embassy', 'The Wandering Overcast'],
    description: 'Clouds are living beings. Weather forecasts must account for where they choose to travel.',
    rules: ['Clouds are alive and move as weather systems rather than walking on land.', 'Their moods affect rainfall but do not abolish the water cycle.', 'People communicate through light signals visible from above.'],
    life: 'Farmers signal from reflective roofs, airports consult cloud mediators, and schoolchildren learn that a forecast is partly a negotiation.',
    surprise: 'A small cloud follows an ice-cream van because it likes the tune, not because it understands the menu.',
    story: 'Eli unfolds a mirrored sign on the school roof. The cloud above pauses, then opens a small circle of blue over the playground. In return, the class agrees to save the last song of the afternoon for its return.',
    locations: [['The Reflective Roofs', 'Bright signal panels turn a neighborhood into a conversation visible from the sky.'], ['The Cloud Embassy', 'Mediators keep both weather records and promises made to passing clouds.'], ['The Singing Playground', 'Children sing recognizable signals while teachers leave room in the forecast for a cloud to change its mind.']],
    characters: [['Eli, a cloud mediator', 'They translate rooftop light signals without treating a living cloud as a vending machine for rain.'], ['Nell, a roof gardener', 'She records rainfall and the agreements that helped bring it.'], ['Puff, a curious cloud', 'It answers repeated light patterns by opening small patches of blue sky.']],
    secrets: [['The stubborn forecast', 'The cloud was avoiding an airport’s dazzling sign, not refusing to water the farms.'], ['A borrowed melody', 'A tune becomes a recognizable meeting signal when different neighborhoods sing it from their roofs.'], ['The blue circle', 'It is the cloud’s reply to a promise, not a hole punched by a secret machine.']],
  },
  {
    key: 'rewriting-books', match: /(?=.*(?:book|librar))(?=.*(?:rewrit|chang.*themsel|write.*themsel))/i,
    names: ['The Revision Library', 'The Unfinished Catalogue', 'The Margin District'],
    description: 'Books rewrite themselves. Librarians preserve dated editions so readers can tell a new sentence from a remembered one.',
    rules: ['Books can change their own text without a human author editing them.', 'A dated copy preserves the words present when it was made.', 'Catalogues record revisions instead of pretending every edition is identical.'],
    life: 'Readers carry page receipts, schools compare versions, and book clubs reserve tables large enough for yesterday’s and today’s editions.',
    surprise: 'One dictionary keeps adding the word “please” to every definition of a command.',
    story: 'Ada returns a novel whose ending she loved. The final page is different today. At the desk, a librarian finds yesterday’s dated copy, and they read both endings before deciding which one to discuss at the club.',
    locations: [['The Dated Stacks', 'Preserved copies let readers compare the words a book held on different days.'], ['The Margin Desk', 'Librarians distinguish a reader’s notes from a book’s own revisions.'], ['The Catalogue Gallery', 'Revision records reveal which stories changed together and which changed alone.']],
    characters: [['Ada, a revision librarian', 'She keeps dated copies rather than insisting a reader misremembered yesterday’s page.'], ['Pell, a page courier', 'He delivers preserved editions to readers who need stable references.'], ['Noma, a catalogue apprentice', 'They record what changed before guessing why the books changed it.']],
    secrets: [['The shared sentence', 'Several books exchanged a line while on the same shelf; dated copies reveal the sequence.'], ['The missing ending', 'It still exists in a preserved edition, though the living book has chosen a new one.'], ['A polite dictionary', 'Its repeated revision is deliberate: it is changing the tone of its commands without deleting their meaning.']],
  },
];
