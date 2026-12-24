import { cardClass, cn } from '../../src/lib/ui';
import { TextArea } from './TextArea';

const LIMIT = 500;

export function SummaryCard({ summary, onChange }: { summary: string; onChange: (summary: string) => void }) {
  return (
    <section aria-labelledby="summary-heading" className={cn(cardClass, 'flex flex-col gap-4 p-5 sm:p-6')}>
      <div className="flex items-center justify-between gap-4">
        <h2 id="summary-heading" className="text-lg font-bold">
          Summary
        </h2>
        <span className={cn('text-xs tabular-nums', summary.length > LIMIT ? 'font-semibold text-destructive' : 'text-muted-foreground')}>
          {summary.length} / {LIMIT}
        </span>
      </div>
      <TextArea
        aria-labelledby="summary-heading"
        value={summary}
        onChange={onChange}
        placeholder="Two or three sentences: what you do, how long you have done it, and what you do best."
      />
    </section>
  );
}
