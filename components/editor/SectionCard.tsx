import { Plus } from 'apen-icons';
import { newId, newItem } from '../../src/lib/resume';
import { sectionIcons } from '../../src/lib/sections';
import { button, cardClass, cn } from '../../src/lib/ui';
import type { DynamicSection, SectionItem } from '../../src/types';
import { moveItem } from './move';
import { ItemEditor, RowButtons, type RowActions } from './ItemEditor';

interface SectionCardProps extends Omit<RowActions, 'onDuplicate'> {
  section: DynamicSection;
  onChange: (changes: Partial<DynamicSection>) => void;
  onRemoveItem: (item: SectionItem) => void;
}

export function SectionCard({ section, onChange, onRemoveItem, ...actions }: SectionCardProps) {
  const { items, type } = section;
  const Icon = sectionIcons[type];
  const setItems = (next: SectionItem[]) => onChange({ items: next });

  return (
    <section aria-label={section.title} className={cn(cardClass, 'flex flex-col gap-4 p-5 sm:p-6')}>
      <div className="flex items-center gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-muted">
          <Icon className="size-5" />
        </span>
        <input
          aria-label="Section title"
          value={section.title}
          onChange={(event) => onChange({ title: event.target.value })}
          placeholder="Section title"
          className="min-w-0 flex-1 rounded-lg bg-transparent px-1 py-1 font-heading text-lg font-bold outline-none focus-visible:ring-4 focus-visible:ring-ring/15"
        />
        <RowButtons name={section.title || 'section'} {...actions} />
      </div>

      {items.map((item, index) => (
        <ItemEditor
          key={item.id}
          item={item}
          type={type}
          onChange={(changes) => setItems(items.map((other) => (other.id === item.id ? { ...other, ...changes } : other)))}
          onMove={{
            up: index > 0 ? () => setItems(moveItem(items, index, -1)) : undefined,
            down: index < items.length - 1 ? () => setItems(moveItem(items, index, 1)) : undefined,
          }}
          onDuplicate={() => setItems(items.toSpliced(index + 1, 0, { ...item, id: newId() }))}
          onRemove={() => onRemoveItem(item)}
        />
      ))}

      <button type="button" onClick={() => setItems([...items, newItem(type)])} className={button({ variant: 'secondary', className: 'w-full' })}>
        <Plus /> Add entry
      </button>
    </section>
  );
}
