import { Star } from 'lucide-react';
import type { Possibility } from '@/lib/engine';
import { WorldArt } from './world-art';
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
      className={`theme-${p.theme} rise relative flex flex-col items-center text-center p-6 pt-10 rounded-2xl ${lab ? 'lab-card bg-card' : 'border bg-card/60 backdrop-blur'} ${active ? (lab ? 'ring-4 ring-accent' : 'ring-1 ring-[hsl(var(--tone))]') : ''}`}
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
      <button onClick={onOpen} aria-label={`Open ${p.title}`} className={`group mt-4 block w-40 overflow-hidden arch transition-transform duration-500 hover:-translate-y-1 ${lab ? 'border-2 border-border' : 'border border-[hsl(var(--tone)/0.6)] shadow-[0_30px_60px_-30px_hsl(var(--tone)/0.7)]'} ${active ? 'scale-[1.04]' : ''}`} data-testid={`door-${p.id}`}>
        <WorldArt seed={p.id + p.title} title={p.title} className="aspect-[3/4]" imgClassName="transition-transform duration-700 group-hover:scale-110" />
      </button>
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
