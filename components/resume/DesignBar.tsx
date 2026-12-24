import { Check } from 'apen-icons';
import { accents, findTemplate, fonts, papers, sizes, templates, type FontId, type Settings } from '../../src/lib/templates';
import { cardClass, cn } from '../../src/lib/ui';
import { Select } from '../global/Field';

const sizeNames: Record<keyof typeof sizes, string> = { small: 'Small', medium: 'Medium', large: 'Large' };

/** Template, colour, font, text size and paper, above the preview. */
export function DesignBar({ settings, onChange, pageCount }: { settings: Settings; onChange: (settings: Settings) => void; pageCount: number }) {
  const template = findTemplate(settings.template);
  const accent = settings.accent ?? template.accent;
  const set = (changes: Partial<Settings>) => onChange({ ...settings, ...changes });

  return (
    <div className={cn(cardClass, 'flex shrink-0 flex-col gap-3 p-3')}>
      <div role="group" aria-label="Template" className="scrollbar-none -mx-3 flex gap-1.5 overflow-x-auto px-3 py-0.5 md:flex-wrap">
        {templates.map(({ id, name }) => (
          <button
            key={id}
            type="button"
            aria-pressed={template.id === id}
            // A new template brings its own colour and font.
            onClick={() => set({ template: id, accent: null, font: null })}
            className={cn(
              'inline-flex h-8 shrink-0 items-center rounded-full px-3.5 text-xs font-semibold transition-colors outline-none focus-visible:ring-4 focus-visible:ring-ring/25',
              template.id === id ? 'bg-foreground text-background' : 'bg-muted text-muted-foreground hover:bg-accent hover:text-foreground',
            )}
          >
            {name}
          </button>
        ))}
      </div>
      <div className="flex items-center justify-between gap-4">
        <div role="group" aria-label="Colour" className="flex items-center gap-1.5 pl-1">
          {accents.map(({ name, value }) => (
            <button
              key={value}
              type="button"
              aria-label={name}
              aria-pressed={accent === value}
              title={name}
              onClick={() => set({ accent: value })}
              style={{ background: value }}
              className="flex size-6 items-center justify-center rounded-full text-white ring-1 ring-white/20 transition outline-none hover:scale-110 focus-visible:ring-4 focus-visible:ring-ring/40"
            >
              {accent === value && <Check className="size-3.5" />}
            </button>
          ))}
        </div>
        <span className="pr-2 text-xs font-semibold whitespace-nowrap text-muted-foreground" aria-live="polite">
          {pageCount} {pageCount === 1 ? 'page' : 'pages'}
        </span>
      </div>
      <div className="grid grid-cols-3 gap-2">
        <Select aria-label="Font" value={settings.font ?? template.font} onChange={(event) => set({ font: event.target.value as FontId })}>
          {Object.entries(fonts).map(([id, font]) => (
            <option key={id} value={id}>
              {font.name}
            </option>
          ))}
        </Select>
        <Select aria-label="Text size" value={settings.size} onChange={(event) => set({ size: event.target.value as Settings['size'] })}>
          {Object.entries(sizeNames).map(([id, name]) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </Select>
        <Select aria-label="Paper size" value={settings.paper} onChange={(event) => set({ paper: event.target.value as Settings['paper'] })}>
          {Object.entries(papers).map(([id, paper]) => (
            <option key={id} value={id}>
              {paper.name}
            </option>
          ))}
        </Select>
      </div>
    </div>
  );
}
