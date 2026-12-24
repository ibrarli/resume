import { FileUp, FileUser } from 'apen-icons';
import type { Check } from '../../src/lib/checks';
import { isBlank, newId, newItem } from '../../src/lib/resume';
import { sectionPresets } from '../../src/lib/sections';
import { button, cardClass, cn } from '../../src/lib/ui';
import type { ResumeData } from '../../src/types';
import { ChecksCard } from './ChecksCard';
import { moveItem } from './move';
import { ProfileCard } from './ProfileCard';
import { SectionCard } from './SectionCard';
import { SummaryCard } from './SummaryCard';

interface EditorProps {
  data: ResumeData;
  checks: Check[];
  onChange: (data: ResumeData) => void;
  /** Applies a change that removes something, and offers to undo it. */
  onRemove: (data: ResumeData, message: string) => void;
  onImport: () => void;
  onExample: () => void;
  onError: (message: string) => void;
}

const links = [
  { href: 'https://tools.apenapps.com', label: 'Apen Tools' },
  { href: 'https://www.apenapps.com', label: 'Apen Apps' },
  { href: 'https://www.apenapps.com/privacy-policy', label: 'Privacy' },
  { href: 'https://www.apenapps.com/contact', label: 'Contact' },
];

export function Editor({ data, checks, onChange, onRemove, onImport, onExample, onError }: EditorProps) {
  const { sections } = data;
  const setSections = (next: ResumeData['sections']) => onChange({ ...data, sections: next });

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-4">
      {isBlank(data) ? (
        <section className={cn(cardClass, 'flex flex-col gap-4 p-6 sm:p-8')}>
          <h1 className="text-3xl leading-tight font-bold tracking-tight text-balance sm:text-4xl">
            Make a resume that <span className="text-brand-gradient">gets read</span>
          </h1>
          <p className="text-muted-foreground">
            Fill in the form, pick a template and download a PDF. It is free, and your details stay in this browser.
          </p>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={onImport} className={button()}>
              <FileUp /> Import a resume
            </button>
            <button type="button" onClick={onExample} className={button({ variant: 'secondary' })}>
              <FileUser /> Show an example
            </button>
          </div>
        </section>
      ) : (
        <ChecksCard checks={checks} />
      )}

      <ProfileCard info={data.personalInfo} onChange={(changes) => onChange({ ...data, personalInfo: { ...data.personalInfo, ...changes } })} onError={onError} />
      <SummaryCard summary={data.summary} onChange={(summary) => onChange({ ...data, summary })} />

      {sections.map((section, index) => (
        <SectionCard
          key={section.id}
          section={section}
          onChange={(changes) => setSections(sections.map((other) => (other.id === section.id ? { ...other, ...changes } : other)))}
          onMove={{
            up: index > 0 ? () => setSections(moveItem(sections, index, -1)) : undefined,
            down: index < sections.length - 1 ? () => setSections(moveItem(sections, index, 1)) : undefined,
          }}
          onRemove={() => onRemove({ ...data, sections: sections.filter((other) => other.id !== section.id) }, `${section.title || 'Section'} deleted`)}
          onRemoveItem={(item) =>
            onRemove(
              {
                ...data,
                sections: sections.map((other) => (other.id === section.id ? { ...other, items: other.items.filter(({ id }) => id !== item.id) } : other)),
              },
              `${item.title || 'Entry'} deleted`,
            )
          }
        />
      ))}

      <section aria-labelledby="add-heading" className={cn(cardClass, 'flex flex-col gap-4 p-5 sm:p-6')}>
        <h2 id="add-heading" className="text-lg font-bold">
          Add a section
        </h2>
        <div className="flex flex-wrap gap-2">
          {sectionPresets.map(({ label, title, type, icon: Icon }) => (
            <button
              key={label}
              type="button"
              onClick={() => setSections([...sections, { id: newId(), title, type, items: [newItem(type)] }])}
              className={button({ variant: 'secondary', size: 'sm', className: 'h-9' })}
            >
              <Icon className="text-muted-foreground" /> {label}
            </button>
          ))}
        </div>
      </section>

      <footer className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 px-2 py-3 text-xs text-muted-foreground">
        <p>&copy; {new Date().getFullYear()} Apen Apps. Your resume is saved only in this browser.</p>
        <div className="flex flex-wrap gap-x-4 gap-y-1">
          {links.map((link) => (
            <a key={link.href} href={link.href} target="_blank" rel="noreferrer" className="hover:text-foreground">
              {link.label}
            </a>
          ))}
        </div>
      </footer>
    </div>
  );
}
