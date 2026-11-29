# Optional lab and portal worlds

## Where to enter

- **Make It Weird → Mad Scientist Lab**, `/lab`: optional experiment workspace. The simple object creator remains at `/create`. Entering the lab with a simple-creator project offers a separate notebook; it does not replace that project.
- **What If?**, `/explore`: open a question, visit one of three worlds, and collect discoveries inside it.
- The shared homepage remains a selector for three apps. Comic Lab is unchanged.

## Lab workflow

Enter an object or idea, choose an invention, world, character or story, and choose Calm, Bubbling or Unstable chaos. “More dials” controls imagination, physical distortion and surprise. These affect the generated method, description, limitations and observation, rather than just numerical scores.

Run experiment makes three classified results. Run again appends another trial without deleting earlier results. Make it stranger adds a child result, retaining its source and stopping honestly at maximum chaos and surprise. Results retain the settings with which they were created; later dial changes do not rewrite them.

Save discovery marks a result and awaits the existing server save. The save indicator distinguishes server confirmation from pending/device-only recovery. Share uses the device's share sheet or downloads a text file; it never invents a public project URL. Open a portal sends a bounded What If premise to a fresh portal form, leaving the lab notebook intact.

## Portal workflow and limits

The local detailed library currently has ten authored profiles: suspended sky oceans, surviving dinosaurs, communicating stars, physical dreams, personal time, animal civilizations, a missing moon, traded memories, living clouds, and self-rewriting books. Three social variants give each question distinct worlds. Original SVG scenes reflect these profiles without paid or remote images.

This is a finite rule-based writing system, not an open-ended language model. Unknown questions use the existing broader templates, with an explicit notice and neutral artwork. Older saved worlds keep their original prose; opening them does not regenerate their canon.

Exploring a location, meeting a character and revealing a secret append discoveries to the current world. Each records that world's active rules; later encounters can refer to the last place visited. Existing discoveries can be reopened without generating them again. The vocabulary is finite, with numbered districts/encounters after the authored initial set; the limit is sixty discoveries per world.

Change a rule offers supported **community policy** alternatives, not arbitrary physics editing. It changes one social rule in a new child world, preserving the physical premise and the original world's discoveries. New discoveries use the child's rules. A visible lineage message links back to the original.

Return to the portal revisits the world's choices; New What If starts a separate project. Classic rooms, decisions, branching, comparison, maps, history and local Storyteller remain available in expandable sections.

## Persistence and costs

The existing anonymous, owner-scoped project API stores optional lab/portal metadata inside the existing session document. No database migration, new endpoint, provider, credential or paid AI service is required. Saved lab notebooks reopen in `/lab`, including unfinished lab drafts. Revision checks, outbox recovery, versions and server-save status remain authoritative.

Experiment generation, world writing, exploration, branching and all new illustrations run locally. They do not call an AI image, text, speech or other generation API. This is not a promise of free hosting, database storage or zero overall platform usage charges.

## Checks

`packages/possibility-engine/facility.test.ts` covers reproducibility, distinct results, all output types/dials, app routing, preservation, surprise diversity, handoff, all eight primary portal premises, discovery continuity/limits, one-rule branches, legacy compatibility, metadata validation and the absence of generation requests in new engine/art modules.
