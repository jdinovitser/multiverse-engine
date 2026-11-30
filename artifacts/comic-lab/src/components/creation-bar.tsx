import { Wand2 } from 'lucide-react';
import { createPortal } from 'react-dom';
import { useEffect, useRef } from 'react';

export function creationFocusScroll(field: { top: number; bottom: number }, safe: { top: number; bottom: number }) {
  if (field.bottom > safe.bottom) return field.bottom - safe.bottom;
  if (field.top < safe.top) return field.top - safe.top;
  return 0;
}

/** A real form submit button, kept within reach even on long mobile forms. */
export function CreationBar({ form, label, disabled = false, hint, error }: {
  form: string;
  label: string;
  disabled?: boolean;
  hint?: string;
  error?: string | null;
}) {
  const barRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let frame = 0;
    const reveal = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const field = document.activeElement;
        const bar = barRef.current;
        if (!bar || !(field instanceof HTMLElement) || !field.matches('input, textarea, select') || field.closest('form')?.id !== form) return;
        const viewport = window.visualViewport;
        const top = Math.max(112, (viewport?.offsetTop ?? 0) + 16);
        const bottom = Math.min(bar.getBoundingClientRect().top, (viewport?.offsetTop ?? 0) + (viewport?.height ?? window.innerHeight)) - 16;
        const delta = creationFocusScroll(field.getBoundingClientRect(), { top, bottom });
        if (delta) window.scrollBy({ top: delta, behavior: 'auto' });
      });
    };
    document.addEventListener('focusin', reveal);
    window.visualViewport?.addEventListener('resize', reveal);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener('focusin', reveal);
      window.visualViewport?.removeEventListener('resize', reveal);
    };
  }, [form]);
  const bar = (
    <div ref={barRef} className="creation-bar" role="region" aria-label="Create from your form">
      <div className="creation-bar__inner">
        <p id={`${form}-action-hint`} className="text-xs text-muted-foreground" role={error ? 'alert' : undefined}>
          {error || hint || 'Uses your form entries. Review the preview, then save it.'}
        </p>
        <button
          type="submit"
          form={form}
          className="btn btn-primary !min-h-12 shrink-0"
          disabled={disabled}
          aria-describedby={`${form}-action-hint`}
          data-testid={`button-create-${form}`}
        >
          <Wand2 className="h-4 w-4" />{label}
        </button>
      </div>
    </div>
  );
  // Page entrance animations create containing blocks for fixed descendants.
  // Mount outside them so the action stays anchored to the actual viewport.
  return typeof document === 'undefined' ? bar : createPortal(bar, document.body);
}
