import { useEffect, useRef, useState, type ReactNode } from 'react';

const GAP = 24;

/** Shows the pages at a size that fits the space. */
export function Preview({ pages, width, height }: { pages: ReactNode[]; width: number; height: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);

  useEffect(() => {
    if (!ref.current) return;
    const observer = new ResizeObserver(([entry]) => setScale(Math.min(1, entry.contentRect.width / width)));
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [width]);

  return (
    <div ref={ref} aria-label="Resume preview" role="region" className="w-full">
      {scale > 0 && (
        <div className="mx-auto" style={{ width: width * scale, height: (pages.length * (height + GAP) - GAP) * scale }}>
          <div className="flex origin-top-left flex-col [&>*]:rounded-md [&>*]:shadow-md" style={{ width, gap: GAP, transform: `scale(${scale})` }}>
            {pages}
          </div>
        </div>
      )}
    </div>
  );
}
