import { Star } from 'lucide-react';
import { Door, type Possibility } from '@/lib/engine';
import { ScoreMeter } from './score-meter';

interface Props {
  p: Possibility;
  index: number;
  active: boolean;
  favorite: boolean;
  onOpen: () => void;
  onFavorite: () => void;
  variant: 'cinematic' | 'lab';
}

export function PossibilityCard({ p, index, active, favorite, onOpen, onFavorite, variant }: Props) {
  const lab = variant === 'lab';
  return (
    <article
      className={`theme-${p.theme} rise relative flex flex-col items-center text-center p-6 pt-8 rounded-2xl ${lab ? 'lab-card bg-card' : 'border bg-card/60 backdrop-blur'} ${active ? (lab ? 'ring-4 ring-accent' : 'ring-1 ring-[hsl(var(--tone))]') : ''}`}
      style={{ animationDelay: `${index * 140}ms`, ...(lab ? { transform: `rotate(${[-1.2, 0.8, -0.4][index % 3]}deg)` } : {}) }}
      data-testid={`card-possibility-${p.id}`}
    >
      <span className="kicker absolute top-4 left-5 text-muted-foreground">{lab ? `Specimen ${String.fromCharCode(65 + index)}` : `Door ${['I', 'II', 'III'][index] ?? index + 1}`}</span>
      <button
        onClick={onFavorite}
        aria-pressed={favorite}
        aria-label={favorite ? 'Remove from favorites' : 'Add to favorites'}
        className="absolute top-3 right-3 p-2 rounded-full hover:bg-muted transition-colors"
        data-testid={`button-favorite-${p.id}`}
      >
        <Star size={16} className={favorite ? 'fill-[hsl(var(--tone))] text-[hsl(var(--tone))]' : 'text-muted-foreground'} />
      </button>
      <Door theme={p.theme as 'amber' | 'teal' | 'violet'} variant={variant} label="" size={120} open={active} onActivate={onOpen} testId={`door-${p.id}`} caption={`Open ${p.title}`} />
      <h3 className="mt-5 text-2xl leading-tight font-display">{p.title}</h3>
      <p className="mt-2 text-sm text-muted-foreground line-clamp-3">{p.subtitle}</p>
      <div className="mt-5 w-full space-y-1.5">
        <ScoreMeter label="Diversity" value={p.score.diversity} />
        <ScoreMeter label="Surprise" value={p.score.surprise} />
      </div>
      <button
        onClick={onOpen}
        className={`mt-6 w-full py-2.5 rounded-full text-sm font-medium transition-all ${lab ? 'border-2 border-border bg-secondary hover:bg-primary hover:text-primary-foreground' : 'border border-[hsl(var(--tone)/0.5)] hover:bg-[hsl(var(--tone))] hover:text-primary-foreground'}`}
        data-testid={`button-open-${p.id}`}
      >
        {active ? 'Currently inside' : lab ? 'Examine specimen' : 'Step through'}
      </button>
    </article>
  );
}
