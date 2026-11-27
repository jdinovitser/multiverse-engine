import { getListMultiverseImagesQueryKey, useListMultiverseImages } from '@workspace/api-client-react';
import { WorldArt } from '@/components/world-art';
import type { Possibility } from '@/lib/engine';

/** Large illustrated banner for the selected world. Uses an already-saved image for this possibility if one exists (read-only), else its procedural landscape. */
export function WorldPlate({ p, projectId, className = '' }: { p: Possibility; projectId: string | null; className?: string }) {
  const id = projectId ?? '';
  const images = useListMultiverseImages(id, { query: { enabled: !!projectId, queryKey: getListMultiverseImagesQueryKey(id), staleTime: 60_000 } });
  const ready = (images.data ?? []).filter((i) => i.status === 'ready' && i.url && i.possibilityId === p.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return (
    <div className={className}>
      <WorldArt seed={p.id + p.title} title={p.title} src={ready[0]?.url} className="h-full w-full" imgClassName="transition-transform duration-[1.6s] hover:scale-[1.03]" showLabel />
      {ready.length > 1 && (
        <ul className="mt-2 flex gap-2 overflow-x-auto" aria-label="Saved images of this world">
          {ready.slice(1, 6).map((i) => <li key={i.id}><img src={i.url!} alt={`Saved image of ${p.title}`} loading="lazy" className="h-16 w-24 rounded-md object-cover border" /></li>)}
        </ul>
      )}
    </div>
  );
}
