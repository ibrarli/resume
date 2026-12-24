import type { ReactNode } from 'react';
import { descriptionLines, itemHasContent } from '../../src/lib/resume';
import { isInline } from '../../src/lib/sections';
import type { Template } from '../../src/lib/templates';
import type { DynamicSection, ResumeData } from '../../src/types';
import { contactParts } from './contact';
import { Header, ItemHead, NameBlock } from './parts';

/** A piece of the resume that never splits across two pages. */
export interface Block {
  key: string;
  node: ReactNode;
  /** Stays on the same page as the block after it, such as a heading and its first entry. */
  keepWithNext?: boolean;
}

function sectionBlocks(section: DynamicSection): Block[] {
  const items = section.items.filter(itemHasContent);
  if (!items.length) return [];
  const blocks: Block[] = [
    { key: section.id, keepWithNext: true, node: <h2 className="rs-heading">{section.title}</h2> },
  ];

  for (const item of items) {
    if (isInline(section.type)) {
      blocks.push({
        key: item.id,
        node: (
          <p className="rs-inline">
            {item.title && <strong>{item.title}{item.subtitle && ':'} </strong>}
            {item.subtitle}
          </p>
        ),
      });
      continue;
    }
    const lines = descriptionLines(item);
    blocks.push({ key: item.id, keepWithNext: lines.length > 0, node: <ItemHead item={item} /> });
    lines.forEach((line, index) =>
      blocks.push({
        key: `${item.id}-${index}`,
        node: item.formatMode === 'bullets' ? <p className="rs-bullet"><span>•</span> <span>{line}</span></p> : <p className="rs-text">{line}</p>,
      }),
    );
  }
  return blocks;
}

/** Splits the resume into blocks for the main column and, in the sidebar layout, the side column. */
export function buildBlocks(data: ResumeData, template: Template): { main: Block[]; side: Block[] } {
  const { personalInfo: info, summary, sections } = data;
  const sidebar = template.layout === 'sidebar';
  const main: Block[] = [];
  const side: Block[] = [];

  if (sidebar) {
    side.push({
      key: 'header',
      node: (
        <header className="rs-side-header">
          {info.photo && <img src={info.photo} alt="" className="rs-photo" />}
          <NameBlock info={info} />
          {contactParts(info).map((part) => (
            <p key={part.key} className="rs-side-contact">
              {part.node}
            </p>
          ))}
        </header>
      ),
    });
  } else {
    main.push({ key: 'header', node: <Header info={info} /> });
  }

  if (summary.trim()) {
    main.push({ key: 'summary-heading', keepWithNext: true, node: <h2 className="rs-heading">Professional Summary</h2> });
    main.push({ key: 'summary', node: <p className="rs-text rs-summary">{summary.trim()}</p> });
  }
  for (const section of sections) (sidebar && isInline(section.type) ? side : main).push(...sectionBlocks(section));
  return { main, side };
}
