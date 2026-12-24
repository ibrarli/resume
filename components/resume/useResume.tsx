import { useMemo, type CSSProperties } from 'react';
import { findTemplate, fonts, papers, sizes, type Settings } from '../../src/lib/templates';
import type { ResumeData } from '../../src/types';
import { buildBlocks } from './blocks';
import { Column } from './Column';
import { usePages } from './usePages';
import './resume.css';

const MARGIN = { normal: 52, dense: 40 };
const SIDE_WIDTH = 232;

/** Lays the resume out on real pages. The preview and the PDF both use the result, so they always match. */
export function useResume(data: ResumeData, settings: Settings) {
  const template = findTemplate(settings.template);
  const paper = papers[settings.paper];
  const margin = template.dense ? MARGIN.dense : MARGIN.normal;
  const sidebar = template.layout === 'sidebar';
  const accent = settings.accent ?? template.accent;
  const font = fonts[settings.font ?? template.font];

  const { main, side } = useMemo(() => buildBlocks(data, template), [data, template]);
  const mainWidth = paper.width - margin * 2 - (sidebar ? SIDE_WIDTH - margin + 32 : 0);
  const sideWidth = SIDE_WIDTH - 48;
  const pageHeight = paper.height - margin * 2;
  const layoutKey = `${template.id} ${font.name} ${settings.size} ${settings.paper}`;
  const mainFlow = usePages(main, pageHeight, layoutKey);
  const sideFlow = usePages(side, pageHeight, layoutKey);
  const pageCount = Math.max(mainFlow.pages.length, sideFlow.pages.length);

  const className = `rs rs-align-${template.align} rs-header-${template.header} rs-heading-${template.heading} ${template.dense ? 'rs-dense' : ''} ${sidebar ? 'rs-sidebar' : ''}`;
  const style = {
    '--rs-accent': accent,
    '--rs-margin': `${margin}px`,
    fontFamily: font.family,
    wordSpacing: font.wordSpacing,
    fontSize: `${(template.dense ? 12 : 13) * sizes[settings.size]}px`,
  } as CSSProperties;

  const pages = Array.from({ length: pageCount }, (_, index) => (
    <article key={index} className={`rs-page ${className}`} style={{ ...style, width: paper.width, height: paper.height }}>
      {sidebar && <Column className="rs-side" style={{ width: SIDE_WIDTH }} blocks={sideFlow.pages[index] ?? []} />}
      <Column className="rs-main" style={{ width: mainWidth }} blocks={mainFlow.pages[index] ?? []} />
    </article>
  ));

  const measure = (
    <div className={`rs-measure ${className}`} style={style} aria-hidden="true">
      <Column columnRef={mainFlow.measureRef} style={{ width: mainWidth }} blocks={main} />
      {sidebar && <Column columnRef={sideFlow.measureRef} className="rs-side-text" style={{ width: sideWidth }} blocks={side} />}
    </div>
  );

  return { pages, measure, pageCount, paper };
}
