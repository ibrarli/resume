import { useEffect, useRef, useState } from 'react';
import type { Block } from './blocks';

/** Groups blocks into pages, given each block's height. Returns the index of the first block on each page. */
export function findBreaks(heights: number[], blocks: Block[], pageHeight: number) {
  const breaks = [0];
  let used = 0;
  let index = 0;
  while (index < blocks.length) {
    // Blocks that must stay together move as one group.
    let end = index;
    while (end < blocks.length - 1 && blocks[end].keepWithNext) end++;
    let height = 0;
    for (let i = index; i <= end; i++) height += heights[i] ?? 0;
    if (used > 0 && used + height > pageHeight) {
      breaks.push(index);
      used = 0;
    }
    used += height;
    index = end + 1;
  }
  return breaks;
}

/** Measures a hidden copy of the blocks and works out where each page starts. */
export function usePages(blocks: Block[], pageHeight: number, layoutKey: string) {
  const measureRef = useRef<HTMLDivElement>(null);
  const [breaks, setBreaks] = useState([0]);

  useEffect(() => {
    const element = measureRef.current;
    if (!element) return;
    const measure = () => {
      const heights = [...element.children].map((child) => child.getBoundingClientRect().height);
      const next = findBreaks(heights, blocks, pageHeight);
      setBreaks((current) => (current.join() === next.join() ? current : next));
    };
    // Runs at once, and again when a font or photo finishes loading.
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [blocks, pageHeight, layoutKey]);

  const pages = breaks.map((start, page) => blocks.slice(start, breaks[page + 1]));
  return { measureRef, pages };
}
