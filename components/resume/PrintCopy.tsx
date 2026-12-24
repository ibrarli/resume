import { useEffect, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import type { papers } from '../../src/lib/templates';

/** The copy that goes to the printer or PDF. It sits outside the app, which is hidden while printing. */
export function PrintCopy({ pages, paper }: { pages: ReactNode; paper: (typeof papers)[keyof typeof papers] }) {
  useEffect(() => {
    // No page margin, so browsers have no room to add their own date and address lines.
    const style = document.createElement('style');
    style.textContent = `@page { size: ${paper.css} portrait; margin: 0; }`;
    document.head.append(style);
    return () => style.remove();
  }, [paper]);
  return createPortal(<div className="print-copy">{pages}</div>, document.body);
}
