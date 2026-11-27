import { useId, useState, type CSSProperties, type KeyboardEvent } from 'react';
import './door.css';

export type DoorTheme = 'amber' | 'teal' | 'violet';
export type DoorVariant = 'cinematic' | 'lab';

const TONES: Record<DoorTheme, { light: string; deep: string; glow: string }> = {
  amber: { light: '#ffcf5c', deep: '#b8621b', glow: '#ffe7a8' },
  teal: { light: '#3fd6c2', deep: '#0d6b68', glow: '#b6fff4' },
  violet: { light: '#c79bff', deep: '#5d2c9c', glow: '#ecdcff' },
};

export interface DoorProps {
  theme?: DoorTheme;
  variant?: DoorVariant;
  /** Controlled open state. If omitted, the door opens on hover/focus. */
  open?: boolean;
  label: string;
  caption?: string;
  size?: number;
  onActivate?: () => void;
  className?: string;
  testId?: string;
}

/** Original SVG doorway. Leaf swings in 3D, light spills from the other side. */
export function Door({
  theme = 'amber',
  variant = 'cinematic',
  open,
  label,
  caption,
  size = 180,
  onActivate,
  className = '',
  testId,
}: DoorProps) {
  const [hover, setHover] = useState(false);
  const uid = useId().replace(/:/g, '');
  const isOpen = open ?? hover;
  const tone = TONES[theme];
  const style = {
    '--door-w': `${size}px`,
    '--door-light': tone.light,
    '--door-deep': tone.deep,
    '--door-glow': tone.glow,
  } as CSSProperties;

  const onKey = (e: KeyboardEvent) => {
    if (!onActivate) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onActivate();
    }
  };

  const interactive = Boolean(onActivate);
  return (
    <div
      className={`mv-door mv-door--${variant} ${isOpen ? 'is-open' : ''} ${interactive ? 'is-interactive' : ''} ${className}`}
      style={style}
      role={interactive ? 'button' : 'img'}
      tabIndex={interactive ? 0 : undefined}
      aria-label={caption ? `${label}. ${caption}` : label}
      data-testid={testId}
      onClick={onActivate}
      onKeyDown={onKey}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onFocus={() => setHover(true)}
      onBlur={() => setHover(false)}
    >
      <div className="mv-door__stage">
        <svg className="mv-door__beyond" viewBox="0 0 120 180" aria-hidden="true">
          <defs>
            <radialGradient id={`g${uid}`} cx="50%" cy="60%" r="70%">
              <stop offset="0%" stopColor={tone.glow} />
              <stop offset="45%" stopColor={tone.light} />
              <stop offset="100%" stopColor={tone.deep} />
            </radialGradient>
            <clipPath id={`c${uid}`}>
              <path d="M14 180 V60 A46 46 0 0 1 106 60 V180 Z" />
            </clipPath>
          </defs>
          <g clipPath={`url(#c${uid})`}>
            <rect width="120" height="180" fill={`url(#g${uid})`} />
            {variant === 'cinematic' ? (
              <g fill="#fff8e6" className="mv-door__stars">
                <circle cx="34" cy="48" r="1.2" />
                <circle cx="80" cy="38" r="0.9" />
                <circle cx="62" cy="70" r="1.6" />
                <circle cx="88" cy="96" r="0.8" />
                <circle cx="30" cy="110" r="1" />
                <path d="M20 180 Q60 120 100 180" fill={tone.deep} opacity="0.55" />
                <circle cx="60" cy="58" r="12" fill={tone.glow} opacity="0.85" />
              </g>
            ) : (
              <g className="mv-door__stars">
                <circle cx="40" cy="60" r="10" fill="#ff6a4d" />
                <rect x="62" y="80" width="22" height="22" fill="#cbf24a" transform="rotate(18 73 91)" />
                <path d="M30 130 l14 -24 l14 24 z" fill="#2f55e0" />
                <circle cx="82" cy="140" r="7" fill="#1d1733" />
                <path d="M50 40 q10 -14 20 0 t20 0" stroke="#1d1733" strokeWidth="3" fill="none" />
              </g>
            )}
          </g>
        </svg>
        <svg className="mv-door__leaf" viewBox="0 0 120 180" aria-hidden="true">
          <path
            d="M14 180 V60 A46 46 0 0 1 106 60 V180 Z"
            fill={variant === 'lab' ? '#f7efe0' : '#231a3a'}
            stroke={variant === 'lab' ? '#1d1733' : tone.light}
            strokeWidth={variant === 'lab' ? 3 : 1.2}
          />
          <path d="M26 172 V66 A34 34 0 0 1 94 66 V172 Z" fill="none" stroke={variant === 'lab' ? '#1d1733' : tone.light} strokeOpacity={variant === 'lab' ? 1 : 0.45} strokeWidth="1.2" />
          <line x1="60" y1="32" x2="60" y2="172" stroke={variant === 'lab' ? '#1d1733' : tone.light} strokeOpacity={variant === 'lab' ? 1 : 0.3} strokeWidth="1" />
          <rect x="32" y="110" width="22" height="50" rx="2" fill="none" stroke={variant === 'lab' ? '#1d1733' : tone.light} strokeOpacity={variant === 'lab' ? 1 : 0.35} />
          <rect x="66" y="110" width="22" height="50" rx="2" fill="none" stroke={variant === 'lab' ? '#1d1733' : tone.light} strokeOpacity={variant === 'lab' ? 1 : 0.35} />
          <circle cx="88" cy="104" r="3.6" fill={tone.light} />
          <path d="M57 86 a3 3 0 1 1 6 0 l1.5 9 h-9 z" fill={variant === 'lab' ? '#1d1733' : tone.light} opacity="0.9" />
        </svg>
        <svg className="mv-door__frame" viewBox="0 0 120 180" aria-hidden="true">
          <path d="M8 180 V60 A52 52 0 0 1 112 60 V180" fill="none" stroke={variant === 'lab' ? '#1d1733' : tone.light} strokeWidth={variant === 'lab' ? 4 : 2} />
          {variant === 'cinematic' && <path d="M3 180 V60 A57 57 0 0 1 117 60 V180" fill="none" stroke={tone.light} strokeOpacity="0.25" strokeWidth="0.8" strokeDasharray="2 4" />}
        </svg>
        <div className="mv-door__spill" aria-hidden="true" />
      </div>
      {(caption || label) && (
        <div className="mv-door__caption">
          <span className="mv-door__label">{label}</span>
          {caption && <span className="mv-door__sub">{caption}</span>}
        </div>
      )}
    </div>
  );
}

export default Door;
