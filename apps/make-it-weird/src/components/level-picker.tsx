import { useRef, type KeyboardEvent } from 'react';

/** Accessible 3-option radiogroup with arrow-key navigation. */
export function LevelPicker({ label, hint, value, onChange, names, id }: { label: string; hint?: string; value: 1 | 2 | 3; onChange: (v: 1 | 2 | 3) => void; names: [string, string, string]; id: string }) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const onKey = (e: KeyboardEvent) => {
    const d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const n = (((value - 1 + d) % 3) + 3) % 3;
    onChange((n + 1) as 1 | 2 | 3);
    refs.current[n]?.focus();
  };
  return (
    <div>
      <p id={`${id}-label`} className="text-sm font-semibold">{label}</p>
      {hint && <p className="text-xs f-muted">{hint}</p>}
      <div role="radiogroup" aria-labelledby={`${id}-label`} className="f-seg mt-2">
        {names.map((n, i) => (
          <button key={n} type="button" role="radio" ref={(el) => { refs.current[i] = el; }} aria-checked={value === i + 1} tabIndex={value === i + 1 ? 0 : -1} onKeyDown={onKey} onClick={() => onChange((i + 1) as 1 | 2 | 3)} data-testid={`radio-${id}-${i + 1}`}>
            {n}
          </button>
        ))}
      </div>
    </div>
  );
}
