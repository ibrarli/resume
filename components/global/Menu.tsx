import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Moon } from 'apen-icons';
import { cn } from '../../src/lib/ui';

/** A button that opens a small list of actions. */
export function Menu({ label, trigger, triggerClass, children }: { label: string; trigger: ReactNode; triggerClass: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (event: Event) => {
      if (event instanceof KeyboardEvent ? event.key === 'Escape' : !ref.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('pointerdown', close);
      document.removeEventListener('keydown', close);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button type="button" aria-expanded={open} aria-label={label} onClick={() => setOpen(!open)} className={triggerClass}>
        {trigger}
      </button>
      {open && (
        <div
          onClick={() => setOpen(false)}
          className="absolute top-full right-0 z-50 mt-2 flex w-64 animate-fade-in flex-col gap-0.5 rounded-3xl bg-popover p-2 text-popover-foreground shadow-xl"
        >
          {children}
        </div>
      )}
    </div>
  );
}

export function MenuItem({ icon: Icon, title, hint, onClick, className }: { icon: typeof Moon; title: string; hint?: string; onClick: () => void; className?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn('flex items-center gap-3 rounded-2xl px-3 py-2 text-left transition-colors outline-none hover:bg-accent focus-visible:bg-accent', className)}
    >
      <Icon className="size-4 shrink-0 text-muted-foreground" />
      <span className="flex flex-col">
        <span className="text-sm font-semibold">{title}</span>
        {hint && <span className="text-xs text-muted-foreground">{hint}</span>}
      </span>
    </button>
  );
}
