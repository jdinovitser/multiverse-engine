import { useMemo, useState } from 'react';
import { Sparkles } from 'lucide-react';
import type { Possibility } from '../../lib/judging-samples';
import { createUmbrellaSample, varyUmbrellaSample } from '../../lib/judging-samples';

/** Interactive local sample: real seeded engine output, computed in memory. No saves or network. */
export function UmbrellaSample() {
  const concepts = useMemo(() => createUmbrellaSample(), []);
  const [selectedId, setSelectedId] = useState<string>(concepts[0]?.id ?? '');
  const [variation, setVariation] = useState<{ from: string; result: Possibility } | null>(null);
  const original = concepts.find((c) => c.id === selectedId) ?? concepts[0];

  const select = (id: string) => { setSelectedId(id); setVariation(null); };
  const vary = () => { if (original) setVariation({ from: original.id, result: varyUmbrellaSample(original) }); };

  if (!original) return null;
  return (
    <div className="arx-panel p-5 md:p-6" data-testid="panel-umbrella-sample">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="arx-kicker">Interactive local sample · Make It Weird</p>
        <span className="arx-mono text-[0.65rem] arx-dim">Real seeded engine output · not saved · no network</span>
      </div>
      <p className="mt-4 text-sm"><span className="arx-dim">Entered input </span><code className="arx-chip !cursor-default inline-block" data-testid="text-sample-input">{original.originalInput || 'an umbrella'}</code><span className="arx-dim ml-2">weirdness 2, seed 42</span></p>

      <p className="arx-kicker !text-[0.6rem] mt-6 mb-2">Three concepts · select an original</p>
      <ul className="grid md:grid-cols-3 gap-2" aria-label="Generated invention concepts">
        {concepts.map((c, i) => (
          <li key={c.id}>
            <button type="button" className="arx-node h-full" aria-pressed={c.id === original.id} onClick={() => select(c.id)} data-testid={`button-select-sample-${i}`}>
              <span className="flex items-center gap-2 arx-kicker !text-[0.58rem]"><span className="arx-node__dot" />Concept {i + 1}</span>
              <span className="block mt-2 font-semibold" data-testid={`text-sample-title-${i}`}>{c.title}</span>
              <span className="block mt-1 text-xs arx-dim line-clamp-3">{c.subtitle}</span>
            </button>
          </li>
        ))}
      </ul>

      <div className="mt-6 grid md:grid-cols-2 gap-4">
        <div className="jg-min0 rounded-xl border border-[hsl(var(--arx-line))] p-4" aria-live="polite">
          <p className="arx-kicker !text-[0.58rem]">Original (unchanged)</p>
          <p className="arx-display text-lg mt-1" data-testid="text-sample-original-title">{original.title}</p>
          <p className="text-sm arx-dim mt-2" data-testid="text-sample-original">{original.description}</p>
          <button type="button" className="arx-btn !py-2 text-sm mt-4" onClick={vary} data-testid="button-sample-variation"><Sparkles size={14} aria-hidden="true" />Make it stranger</button>
        </div>
        <div className="jg-min0 rounded-xl border border-dashed border-[hsl(var(--arx-violet)/.6)] p-4" aria-live="polite" data-testid="panel-sample-variation">
          {variation ? (
            <div className="jg-fade">
              <p className="arx-kicker !text-[0.58rem]">Variation · {variation.result.operation || 'Make it stranger'}</p>
              <p className="arx-display text-lg mt-1" data-testid="text-sample-variation-title">{variation.result.title}</p>
              <p className="text-sm arx-dim mt-2" data-testid="text-sample-variation">{variation.result.description}</p>
              <p className="text-xs mt-3 arx-dim">A new child idea. The original on the left was not rewritten.</p>
            </div>
          ) : <p className="text-sm arx-dim">Choose “Make it stranger” to create a variation of the selected concept. The original stays as it is.</p>}
        </div>
      </div>
    </div>
  );
}
