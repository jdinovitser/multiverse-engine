import { useState, type KeyboardEvent } from 'react';
import { ChevronRight, FileText } from 'lucide-react';
import { sourceEvidence, specificationEvidence, testSourceEvidence } from '../../lib/architecture-evidence';
import { CodeBlock } from './code-block';

export function SourceTabs() {
  const [active, setActive] = useState(0);
  const items = sourceEvidence;
  const current = items[active];
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp' && e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const next = (active + (e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : -1) + items.length) % items.length;
    setActive(next);
    document.getElementById(`src-tab-${items[next].id}`)?.focus();
  };
  return (
    <div className="grid lg:grid-cols-[17rem_1fr] gap-4">
      <div role="tablist" aria-label="Source excerpts" aria-orientation="vertical" className="flex lg:flex-col gap-1 overflow-x-auto" onKeyDown={onKey}>
        {items.map((s, i) => (
          <button key={s.id} id={`src-tab-${s.id}`} role="tab" type="button" aria-selected={i === active} aria-controls="src-panel" tabIndex={i === active ? 0 : -1} className="arx-tab shrink-0" onClick={() => setActive(i)} data-testid={`tab-source-${s.id}`}>
            <span className="opacity-60 mr-2">{String(i + 1).padStart(2, '0')}</span>{s.title}
          </button>
        ))}
      </div>
      <div id="src-panel" role="tabpanel" aria-labelledby={`src-tab-${current.id}`} className="min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <span className="arx-mono text-xs arx-dim">{current.path}</span>
          <span className="arx-kicker !text-[0.6rem]">Loaded from repository source</span>
        </div>
        <CodeBlock code={current.code} label={`Source excerpt from ${current.path}`} testId={`code-source-${current.id}`} />
        <p className="mt-3 text-sm arx-dim">{current.explanation}</p>
      </div>
    </div>
  );
}

export function SpecDisclosures() {
  return (
    <ul className="space-y-2">
      {specificationEvidence.map((s) => (
        <li key={s.path}>
          <details className="arx-panel">
            <summary className="flex items-center gap-3 p-4" data-testid={`toggle-spec-${s.title.toLowerCase().replace(/\s+/g, '-')}`}>
              <ChevronRight size={16} className="arx-chev text-[hsl(var(--arx-lilac))]" aria-hidden="true" />
              <FileText size={16} aria-hidden="true" className="arx-dim" />
              <span className="font-semibold">{s.title}</span>
              <span className="arx-mono text-xs arx-dim ml-auto truncate">{s.path}</span>
            </summary>
            <pre className="arx-code !rounded-none !border-x-0 !border-b-0 whitespace-pre-wrap" tabIndex={0} aria-label={`Contents of ${s.path}`}>{s.text}</pre>
          </details>
        </li>
      ))}
    </ul>
  );
}

export function TestDisclosures() {
  return (
    <ul className="space-y-2">
      {testSourceEvidence.map((t) => (
        <li key={t.path}>
          <details className="arx-panel">
            <summary className="flex items-center gap-3 p-4" data-testid={`toggle-test-${t.path.split('/').pop()}`}>
              <ChevronRight size={16} className="arx-chev text-[hsl(var(--arx-lilac))]" aria-hidden="true" />
              <span className="font-semibold text-sm">{t.title}</span>
              <span className="arx-mono text-xs arx-dim ml-auto truncate hidden sm:inline">{t.path}</span>
            </summary>
            <div className="px-3 pb-3"><CodeBlock code={t.code} label={`Test source ${t.path}`} /></div>
          </details>
        </li>
      ))}
    </ul>
  );
}
