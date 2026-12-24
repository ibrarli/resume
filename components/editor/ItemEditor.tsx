import { useState } from 'react';
import { AlignLeft, ArrowDown, ArrowUp, ChevronDown, Copy, List, Trash, TriangleAlert } from 'apen-icons';
import { CITIES_DATA } from '../../src/data/cities';
import { bulletPattern, dateRange, datesAreReversed, itemHasContent } from '../../src/lib/resume';
import { fieldLabels, isInline } from '../../src/lib/sections';
import { button, cn } from '../../src/lib/ui';
import type { SectionItem, SectionType } from '../../src/types';
import { TextField } from '../global/Field';
import { DateField } from './DateField';
import { TextArea } from './TextArea';

const cities = CITIES_DATA.map((city) => city.value);
const levels = ['Native', 'Fluent', 'Professional', 'Intermediate', 'Basic'];

export interface RowActions {
  onMove?: { up?: () => void; down?: () => void };
  onDuplicate?: () => void;
  onRemove: () => void;
}

export function RowButtons({ name, onMove, onDuplicate, onRemove }: RowActions & { name: string }) {
  const className = button({ variant: 'ghost', size: 'icon-sm', className: 'text-muted-foreground' });
  return (
    <div className="flex shrink-0 items-center">
      <button type="button" disabled={!onMove?.up} onClick={onMove?.up} aria-label={`Move ${name} up`} title="Move up" className={className}>
        <ArrowUp />
      </button>
      <button type="button" disabled={!onMove?.down} onClick={onMove?.down} aria-label={`Move ${name} down`} title="Move down" className={className}>
        <ArrowDown />
      </button>
      {onDuplicate && (
        <button type="button" onClick={onDuplicate} aria-label={`Duplicate ${name}`} title="Duplicate" className={cn(className, 'max-sm:hidden')}>
          <Copy />
        </button>
      )}
      <button type="button" onClick={onRemove} aria-label={`Delete ${name}`} title="Delete" className={cn(className, 'hover:text-destructive')}>
        <Trash />
      </button>
    </div>
  );
}

interface ItemEditorProps extends RowActions {
  item: SectionItem;
  type: SectionType;
  onChange: (changes: Partial<SectionItem>) => void;
}

export function ItemEditor({ item, type, onChange, ...actions }: ItemEditorProps) {
  // Finished entries start closed, so a long resume stays easy to scan.
  const [open, setOpen] = useState(() => !itemHasContent(item));
  const labels = fieldLabels[type];
  const name = item.title || item.subtitle || 'New entry';

  if (isInline(type)) {
    return (
      <div className="flex items-end gap-2 rounded-2xl bg-muted/60 p-3 max-sm:flex-col max-sm:items-stretch">
        <TextField label={labels.title} value={item.title} onChange={(title) => onChange({ title })} placeholder={labels.titleHint} className="sm:w-2/5" />
        <TextField
          label={labels.subtitle}
          value={item.subtitle}
          onChange={(subtitle) => onChange({ subtitle })}
          options={type === 'languages' ? levels : undefined}
          placeholder={labels.subtitleHint}
          className="flex-1"
        />
        <div className="self-end pb-1">
          <RowButtons name={name} {...actions} onDuplicate={undefined} />
        </div>
      </div>
    );
  }

  const bullets = item.formatMode === 'bullets';
  const ongoing = item.endDate === 'Present';
  const setFormat = (formatMode: SectionItem['formatMode']) =>
    onChange({
      formatMode,
      description: item.description
        ?.split('\n')
        .map((line) => line.replace(bulletPattern, ''))
        .join('\n'),
    });

  return (
    <div className="rounded-2xl bg-muted/60">
      <div className="flex items-center gap-1 py-2 pr-2 pl-1">
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className="flex min-w-0 flex-1 items-center gap-2 rounded-xl px-3 py-1.5 text-left outline-none focus-visible:ring-4 focus-visible:ring-ring/25"
        >
          <ChevronDown className={cn('size-4 shrink-0 text-muted-foreground transition-transform', !open && '-rotate-90')} />
          <span className="flex min-w-0 flex-col">
            <span className="truncate text-sm font-semibold">{name}</span>
            <span className="truncate text-xs text-muted-foreground">{[item.title && item.subtitle, dateRange(item)].filter(Boolean).join(' · ')}</span>
          </span>
        </button>
        <RowButtons name={name} {...actions} />
      </div>

      {open && (
        <div className="grid gap-4 p-4 pt-1 sm:grid-cols-2">
          <TextField label={labels.title} value={item.title} onChange={(title) => onChange({ title })} placeholder={labels.titleHint} />
          <TextField label={labels.subtitle} value={item.subtitle} onChange={(subtitle) => onChange({ subtitle })} placeholder={labels.subtitleHint} />
          <DateField label={type === 'certifications' || type === 'awards' ? 'Start (optional)' : 'Start'} value={item.startDate} onChange={(startDate) => onChange({ startDate })} />
          {ongoing ? (
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-muted-foreground">End</span>
              <span className="flex h-10 items-center rounded-full bg-secondary px-4 text-sm font-medium">Present</span>
            </div>
          ) : (
            <DateField label={type === 'certifications' || type === 'awards' ? 'Date' : 'End'} value={item.endDate} onChange={(endDate) => onChange({ endDate })} />
          )}
          {type !== 'awards' && type !== 'certifications' && (
            <label className="flex w-fit cursor-pointer items-center gap-2 text-sm sm:col-span-2">
              <input type="checkbox" checked={ongoing} onChange={(event) => onChange({ endDate: event.target.checked ? 'Present' : '' })} className="size-4 accent-primary" />
              {type === 'experience' ? 'I work here now' : 'This is ongoing'}
            </label>
          )}
          {datesAreReversed(item) && (
            <p role="alert" className="flex items-center gap-1.5 text-xs font-semibold text-destructive sm:col-span-2">
              <TriangleAlert className="size-3.5" /> The end date is before the start date.
            </p>
          )}
          {type !== 'awards' && type !== 'certifications' && (
            <TextField
              label="Location"
              value={item.location}
              onChange={(location) => onChange({ location })}
              options={cities}
              placeholder="City, Country or Remote"
              className={type === 'experience' || type === 'education' ? 'sm:col-span-2' : ''}
            />
          )}
          {type !== 'experience' && type !== 'education' && (
            <TextField
              label="Link"
              type="url"
              value={item.link}
              onChange={(link) => onChange({ link })}
              placeholder="example.com"
              className={type === 'awards' || type === 'certifications' ? 'sm:col-span-2' : ''}
            />
          )}

          <div className="flex flex-col gap-2 sm:col-span-2">
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-semibold text-muted-foreground">{bullets ? 'Details: one point per line' : 'Details'}</span>
              <div role="group" aria-label="Details style" className="flex rounded-full bg-secondary p-1">
                {(
                  [
                    ['bullets', 'Bullets', List],
                    ['paragraph', 'Paragraph', AlignLeft],
                  ] as const
                ).map(([mode, label, Icon]) => (
                  <button
                    key={mode}
                    type="button"
                    aria-pressed={item.formatMode === mode}
                    onClick={() => setFormat(mode)}
                    className={cn(
                      'inline-flex h-7 items-center gap-1.5 rounded-full px-3 text-xs font-semibold transition-colors outline-none focus-visible:ring-4 focus-visible:ring-ring/25',
                      item.formatMode === mode ? 'bg-card text-foreground shadow-soft' : 'text-muted-foreground hover:text-foreground',
                    )}
                  >
                    <Icon className="size-3.5" /> {label}
                  </button>
                ))}
              </div>
            </div>
            <TextArea
              aria-label="Details"
              value={item.description ?? ''}
              onChange={(description) => onChange({ description })}
              placeholder={bullets ? 'Raised sales by 20% by redesigning the checkout\nTrained a team of 6 new starters' : 'What you did and what came of it.'}
            />
          </div>
        </div>
      )}
    </div>
  );
}
