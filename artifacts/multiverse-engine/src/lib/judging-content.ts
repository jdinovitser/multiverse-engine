import { architectureSnapshot } from './architecture-evidence';

/** Shared presentation claims. Architecture and judging UI consume these;
 * the recorded demo follows these same factual boundaries. */
export const submissionStory = {
  position: 'One Possibility Engine. Three creative applications.',
  promise: 'One foundation. Infinite possibilities.',
  foundationPitch: 'Three first-class creative applications. A reusable TypeScript foundation with two current generation consumers and an independent starter, engineered with Kiro.',
  opening: 'The Multiverse Engine began with existing creative experiences. Through specification-driven development with Kiro, we developed a reusable TypeScript foundation that allows different applications to share execution infrastructure while retaining their own creative rules.',
  skeletonDistinction: "The Skeleton Crew demonstration is not simply that several applications exist in one repository. It is that distinct applications consume a common, reusable execution foundation, while a separate starter proves that new strategies can be added without importing either application's interface.",
  attribution: architectureSnapshot.attribution,
  demo: { available: false, status: 'A new 2:50 narrated demo has been exported locally for review. A public YouTube URL and final human watch-through are still pending.' },
};

export const judgingApplications = [
  {
    id: 'what-if', name: 'What If?', href: '/explore', consumesCore: true,
    premise: 'What if the ocean floated above the clouds?',
    summary: 'Turn a question into alternate worlds, then explore places, people and secrets.',
    features: ['Scenario generation and discoveries', 'Causal branches and lineage maps', 'Timeline comparison and saved experiences'],
    steps: ['Enter “What if the ocean floated above the clouds?” and choose “Open the portal”.', 'Open “The Hanging Sea” and look for the traveling market following a whale’s shade.', 'Choose “Explore this world” to reveal a place. Notice the character and secret discovery options.', 'If saving, wait for confirmation. Browser identity controls access to saved projects.'],
    lookFor: 'One question becomes a specific world worth exploring. World-specific rules use the shared execution foundation.',
    boundary: 'Causal consequences are locally generated fiction, not predictions. Original worlds are preserved; legacy branches disclose missing cause records.',
  },
  {
    id: 'make-it-weird', name: 'Make It Weird', href: '/create', consumesCore: true,
    premise: 'An ordinary umbrella becomes something extraordinary.',
    summary: 'Turn everyday objects into three inventions, choose a favorite and develop a variation.',
    features: ['Three generated invention concepts', 'Selection and creative variations', 'Original ideas preserved'],
    steps: ['Enter “an umbrella”, choose “Very weird”, then select “Create 3 ideas”.', 'Choose “The Walking Umbrella”: its description gives the umbrella legs so it follows you home.', 'Choose “Make it stranger” to create a new fictional version.', 'Find both versions in “Your ideas” and reopen the original. It has not been rewritten.'],
    lookFor: 'Different creative rules and a different interface, using the same runner. Variations preserve their original idea.',
    boundary: 'Walking and rewinding describe fictional inventions, not physical or time-reversal capabilities of the software.',
  },
  {
    id: 'comic-lab', name: 'Comic Lab', href: '/comic-lab/', consumesCore: false,
    premise: 'Turn saved characters into illustrated stories.',
    summary: 'Build a cast, select saved characters or teams and create a comic you can read.',
    features: ['Saved character and team selection', 'Comic creation with local SVG illustrations', 'Illustrated preview and book reader'],
    steps: ['Create and save an original character in Comic Lab, or use one already in your browser collection.', 'Open Comics, start a comic book and select saved characters or teams from the cast picker.', 'Enter a title and concept, then choose “Create comic book” to inspect the illustrated preview.', 'Choose “Save and read” and turn a page in the reader.'],
    lookFor: 'A saved character becomes part of an illustrated book. This equally important flagship application has its own local creative engine.',
    boundary: 'Not a Possibility Engine consumer. Browser-only saves and a finite original SVG vocabulary; no cloud sync or paid image generation.',
  },
] as const;

export const kiroEngineeringSteps = [
  { title: 'Requirements', detail: 'Kiro worked from structured, Replit-authored requirements defining the reusable foundation.' },
  { title: 'Architecture', detail: 'Project steering separated application-specific rules from reusable execution behavior.' },
  { title: 'Implementation', detail: 'Kiro implemented the generic contract, runner, registry, validation, seeded execution support and explicit failures.' },
  { title: 'Integration', detail: 'Kiro adapted the existing What If? and Make It Weird generation paths to the shared core. Separate application-entry preparation was earlier Replit work.' },
  { title: 'Extensibility', detail: 'Kiro added a writing warm-up starter that imports only the public core, not either application interface.' },
  { title: 'Testing', detail: 'Kiro added foundation and starter tests while preserving the existing seeded baselines. Replit subsequently stabilized and independently checked the workspace.' },
] as const;

/** Labels supplied by the judging brief, not self-assigned scores. */
export const judgingCriteria = [
  { title: 'Potential impact', why: 'Help creators get past the blank page and give developers a working foundation for another creative application.', evidence: 'Try the three creative experiences and inspect the independent writing starter.', href: '#applications' },
  { title: 'Technological implementation', why: 'Generic TypeScript contracts, one runner, registry dispatch, validation, seeded repeatability and explicit failures are integrated into two real generation paths.', evidence: 'Inspect actual core, adapter and test excerpts, then the recorded validation.', href: '#proof' },
  { title: 'Design', why: 'Distinct visual identities and interaction models support different creative jobs within a recognizable ecosystem.', evidence: 'Compare the working portal explorer, invention creator and comic studio.', href: '#applications' },
  { title: 'Innovation / Idea', why: 'The reuse is behavioral, not just visual: different creative strategies share execution, and an unrelated starter can use the core independently.', evidence: 'Inspect the starter and What If? causal multiverse extension; consult the dated validation scope.', href: '#foundation' },
  { title: 'Presentation', why: 'An engine-first story connects three equal creator journeys, Kiro’s engineering contribution and evidence a judge can inspect.', evidence: 'Use this guide, Architecture and the public repository. The narrated video is recorded locally, not yet available on public YouTube. Check dated reports for source/deployment revisions.', href: '#submission-status' },
] as const;
