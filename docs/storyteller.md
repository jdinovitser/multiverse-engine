# The Storyteller

## Content and integration

Story Mode is available on Explore worlds, Create specimens, and saved collection discoveries/favorites. It uses the same possibility and project IDs as the written experience. Keeping a story invokes the existing project save queue; it does not duplicate a world or create an audio record.

The deterministic story arranger groups existing text into five chapters: The Opening, The Discovery, The Experience, The Unexpected, and The Possibility. Short spoken transitions connect the original premise, description, daily-life consequences, twist and questions. Original possibilities are not modified, and no new facts, model requests or story-generation service are introduced.

## Voice choice and costs

The browser's `speechSynthesis` and `SpeechSynthesisUtterance` APIs are the only speech mechanism. Only voices whose metadata explicitly says `localService === true` are eligible. American English has priority. Recognised male voice names are a secondary preference, followed by a local American English voice without a gender hint, then another local voice.

Web Speech has no standard gender, maturity, depth or emotional-expression metadata. A male name hint is not a guarantee; available voices differ across browsers, operating systems and installed language packs. Rate and pitch are modestly adjusted, but native voice quality cannot be made identical across devices.

No audio files are generated, recorded, uploaded or stored. No paid dependencies, remote voices, narration API keys, external audio-generation calls or per-listen service charges are introduced. Existing site hosting/storage/database operating costs remain separate from narration.

## Playback and accessibility

- Listen opens the player without speaking. Play, Resume and Restart are explicit user actions.
- Progress comes only from speech boundary events and completed passages. No estimated duration or advancing fake progress is shown. Where word boundaries are missing, progress is labelled passage-based.
- Stories are split into ordered passages of at most 200 characters. Long individual tokens are bounded too.
- Only one narration controller is active. Replacement, route changes, closing, unmounting and page exit cancel the previous queue and detach utterance handlers.
- Pause freezes active elapsed time. Browser interruptions and timeouts preserve the current passage for an explicit retry rather than claiming completion.
- Hiding the tab interrupts narration conservatively. Press Play to retry the current passage; the beginning of that passage can repeat.
- The player is a keyboard-accessible nonmodal region. Escape closes it, focus returns to the opening control, and the page remains usable. Reading all chapters works without speech support.
- Reduced-motion settings disable decorative speaking/ambient motion.

## Reliability limits

Support for the Web Speech interface does not mean the browser has an installed usable local voice. A device with only remote voices gets a notice and readable chapters rather than silently invoking a network voice. Installing an offline English text-to-speech language pack may require a browser refresh.

Native speech engines can be interrupted by calls, device audio focus, operating-system changes, background restrictions or browser bugs. Start and passage watchdogs display explicit errors if speech fails to begin or stalls. No unsupported promise of cross-browser audible output is made.

## Files

- `src/lib/storyteller/story.ts`: existing-content chapter arrangement and ordered chunk offsets.
- `src/lib/storyteller/speech-controller.ts`: local voice selection, event-driven playback and lifecycle.
- `src/hooks/use-narration.ts`: React subscription and page visibility cleanup.
- `src/components/storyteller/`: provider, Listen actions and illustrated responsive player.
- Explore, Create and My Multiverse pages: contextual entry points; existing project persistence remains authoritative.

Automated controller tests use a deterministic speech-engine fake. They verify ordering and state handling, not the sound or naturalness of a real device voice.
