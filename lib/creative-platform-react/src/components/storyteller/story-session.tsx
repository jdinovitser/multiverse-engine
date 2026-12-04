import { useMemo } from 'react';
import type { OpenStoryArgs } from './storyteller-context';
import { buildStory } from '../../lib/storyteller/story';
import { useNarration } from '../../hooks/use-narration';
import { StoryPlayer } from './story-player';

/** The lifetime of this lazy island owns speech subscriptions and cancellation. */
export default function StorySession({ p, projectId, onSave, saved, onClose }: OpenStoryArgs & { onClose: () => void }) {
  const story = useMemo(() => buildStory(p), [p]);
  // Connecting and setting a story never plays it. Only the player's Play
  // button starts speech. Unmount/replacement uses useNarration's cleanup.
  const narration = useNarration(story);
  return <StoryPlayer p={p} projectId={projectId} story={story} narration={narration} onSave={onSave} saved={!!saved} onClose={onClose} />;
}
