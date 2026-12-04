import { useMemo, type ReactNode } from 'react';

const KEYWORDS = new Set('export import from const let function return if else throw new type interface extends readonly as typeof keyof async await for of in class implements default true false null undefined void unknown string number boolean describe it test expect'.split(' '));
const TOKEN = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|('(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|`(?:\\.|[^`\\])*`)|\b(\d+(?:\.\d+)?)\b|\b([A-Za-z_$][\w$]*)\b/g;

/** Tiny local highlighter: produces React text nodes only, never HTML strings. */
function highlight(code: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  let i = 0;
  for (const m of code.matchAll(TOKEN)) {
    const idx = m.index ?? 0;
    if (idx > last) out.push(code.slice(last, idx));
    let cls = '';
    if (m[1]) cls = 't-c';
    else if (m[2]) cls = 't-s';
    else if (m[3]) cls = 't-n';
    else if (m[4]) cls = KEYWORDS.has(m[4]) ? 't-k' : /^[A-Z]/.test(m[4]) ? 't-t' : '';
    out.push(cls ? <span key={i++} className={cls}>{m[0]}</span> : m[0]);
    last = idx + m[0].length;
  }
  if (last < code.length) out.push(code.slice(last));
  return out;
}

export function CodeBlock({ code, label, testId }: { code: string; label: string; testId?: string }) {
  const nodes = useMemo(() => highlight(code), [code]);
  return (
    <pre className="arx-code" tabIndex={0} aria-label={label} data-testid={testId}><code>{nodes}</code></pre>
  );
}
