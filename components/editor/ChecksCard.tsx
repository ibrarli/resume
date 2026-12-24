import { useState } from 'react';
import { ChevronDown, Circle, CircleCheck } from 'apen-icons';
import type { Check } from '../../src/lib/checks';
import { cardClass, cn } from '../../src/lib/ui';

export function ChecksCard({ checks }: { checks: Check[] }) {
  const [open, setOpen] = useState(false);
  const done = checks.filter((check) => check.done).length;
  const next = checks.find((check) => !check.done);

  return (
    <section aria-label="Resume check" className={cn(cardClass, 'p-5 sm:px-6')}>
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="flex w-full items-center gap-4 rounded-xl text-left outline-none focus-visible:ring-4 focus-visible:ring-ring/25">
        <span className="flex min-w-0 flex-1 flex-col gap-2">
          <span className="flex items-baseline justify-between gap-3">
            <span className="font-heading font-bold">Resume check</span>
            <span className="text-xs font-semibold text-muted-foreground tabular-nums">
              {done} of {checks.length}
            </span>
          </span>
          <span className="h-2 overflow-hidden rounded-full bg-muted">
            <span className="block h-full rounded-full bg-brand-gradient transition-[width]" style={{ width: `${(done / checks.length) * 100}%` }} />
          </span>
          <span className="text-sm text-muted-foreground">{next ? next.hint : 'Your resume has everything recruiters look for.'}</span>
        </span>
        <ChevronDown className={cn('size-4 shrink-0 text-muted-foreground transition-transform', open && 'rotate-180')} />
      </button>
      {open && (
        <ul className="mt-4 grid gap-3 border-t border-border pt-4 sm:grid-cols-2">
          {checks.map((check) => (
            <li key={check.label} className="flex gap-2 text-sm">
              {check.done ? <CircleCheck className="mt-0.5 size-4 shrink-0 text-success" /> : <Circle className="mt-0.5 size-4 shrink-0 text-muted-foreground" />}
              <span>
                <span className="font-semibold">{check.label}</span>
                <span className="sr-only">{check.done ? ': done' : ': to do'}</span>
                {!check.done && <span className="block text-xs text-muted-foreground">{check.hint}</span>}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
