import { useState, type ReactNode } from 'react';
import { ArrowRight } from 'lucide-react';

interface Props {
  prompt: string;
  placeholder: string;
  examples: string[];
  cta: string;
  lab?: boolean;
  onSubmit: (text: string) => string | null;
  children?: ReactNode;
  /** Optional controlled draft (parent autosaves it). */
  value?: string;
  onValueChange?: (text: string) => void;
  disabled?: boolean;
  /** Lab only: numbered input -> options -> generate layout; examples fill the field instead of submitting. */
  stepped?: boolean;
  stepHint?: string;
}

export function SeedInput({ prompt, placeholder, examples, cta, lab, onSubmit, children, value, onValueChange, disabled, stepped, stepHint }: Props) {
  const [inner, setInner] = useState('');
  const text = value ?? inner;
  const setText = (t: string) => { if (value === undefined) setInner(t); onValueChange?.(t); };
  const [error, setError] = useState<string | null>(null);
  const submit = (v = text) => { if (!disabled) setError(onSubmit(v)); };
  if (stepped) {
    const fill = (ex: string) => { setText(ex); if (error) setError(null); requestAnimationFrame(() => document.getElementById('seed')?.focus()); };
    const step = (n: number) => <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground font-mono text-sm font-bold" aria-hidden>{n}</span>;
    return (
      <form onSubmit={(e) => { e.preventDefault(); submit(); }} className="w-full space-y-6">
        <div>
          <label htmlFor="seed" className="flex items-center gap-3 text-lg font-semibold">{step(1)} {prompt}</label>
          {stepHint && <p id="seed-hint" className="mt-1 ml-10 text-sm text-muted-foreground">{stepHint}</p>}
          <textarea id="seed" rows={2} value={text} onChange={(e) => { setText(e.target.value); if (error) setError(null); }}
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submit(); } }}
            placeholder={placeholder} aria-invalid={!!error} aria-describedby={error ? 'seed-error' : stepHint ? 'seed-hint' : undefined}
            className="mt-3 w-full resize-none rounded-2xl border-2 border-border bg-card px-4 py-3 text-lg md:text-xl placeholder:text-muted-foreground/70 focus:border-primary focus:outline-none"
            disabled={disabled} aria-busy={disabled} data-testid="input-seed" />
          {error && <p id="seed-error" role="alert" className="mt-2 text-sm text-destructive" data-testid="text-input-error">{error}</p>}
          <div className="mt-3 flex flex-wrap items-center gap-2" aria-label="Examples">
            <span className="text-sm text-muted-foreground">Or try:</span>
            {examples.map((ex, i) => (
              <button type="button" key={ex} disabled={disabled} onClick={() => fill(ex)} aria-label={`Use example: ${ex}`}
                className="text-sm px-3 py-1 rounded-full border-2 border-border bg-card hover:border-primary disabled:opacity-50" data-testid={`button-example-${i}`}>{ex}</button>
            ))}
          </div>
        </div>
        <div className="flex gap-3">{step(2)}<div className="flex-1 min-w-0 -mt-5">{children}</div></div>
        <div className="flex items-center gap-3">
          {step(3)}
          <button type="submit" disabled={disabled || !text.trim()} className="group flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl font-semibold text-lg bg-primary text-primary-foreground transition-transform active:scale-[0.97] disabled:opacity-50" data-testid="button-generate">
            {cta} <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
          </button>
        </div>
      </form>
    );
  }
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
      className="w-full"
    >
      <label htmlFor="seed" className="kicker text-muted-foreground">{prompt}</label>
      <div className={`mt-3 flex flex-col md:flex-row gap-3 p-2 rounded-2xl ${lab ? 'border-2 border-border bg-card shadow-[6px_6px_0_hsl(var(--border))]' : 'border bg-card/60 backdrop-blur focus-within:border-primary transition-colors'}`}>
        <textarea
          id="seed"
          rows={2}
          value={text}
          onChange={(e) => { setText(e.target.value); if (error) setError(null); }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              submit();
            }
          }}
          placeholder={placeholder}
          aria-invalid={!!error}
          aria-describedby={error ? 'seed-error' : undefined}
          className="flex-1 resize-none bg-transparent px-4 py-3 text-lg md:text-xl font-display italic placeholder:text-muted-foreground/60 focus:outline-none"
          disabled={disabled}
          aria-busy={disabled}
          data-testid="input-seed"
        />
        <button type="submit" disabled={disabled} className={`disabled:opacity-50 ${`group inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-medium bg-primary text-primary-foreground transition-transform active:scale-[0.97] ${lab ? 'border-2 border-border' : ''}`}`} data-testid="button-generate">
          {cta} <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
        </button>
      </div>
      {error && <p id="seed-error" role="alert" className="mt-3 text-sm text-destructive" data-testid="text-input-error">{error}</p>}
      {children}
      <div className="mt-5 flex flex-wrap gap-2" aria-label="Examples">
        {examples.map((ex, i) => (
          <button
            type="button"
            key={ex}
            disabled={disabled}
            onClick={() => submit(ex)}
            className={`text-sm px-3.5 py-1.5 rounded-full transition-all ${lab ? 'border-2 border-border bg-card hover:-rotate-2 hover:bg-secondary' : 'border text-muted-foreground hover:text-foreground hover:border-primary'}`}
            data-testid={`button-example-${i}`}
          >
            {ex}
          </button>
        ))}
      </div>
    </form>
  );
}
