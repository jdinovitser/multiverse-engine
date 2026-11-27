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
}

export function SeedInput({ prompt, placeholder, examples, cta, lab, onSubmit, children }: Props) {
  const [text, setText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const submit = (value = text) => setError(onSubmit(value));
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
          data-testid="input-seed"
        />
        <button type="submit" className={`group inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-medium bg-primary text-primary-foreground transition-transform active:scale-[0.97] ${lab ? 'border-2 border-border' : ''}`} data-testid="button-generate">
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
            onClick={() => { setText(ex); submit(ex); }}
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
