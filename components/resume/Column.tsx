import type { CSSProperties, RefObject } from 'react';
import type { Block } from './blocks';

export function Column({ blocks, className, style, columnRef }: { blocks: Block[]; className?: string; style?: CSSProperties; columnRef?: RefObject<HTMLDivElement | null> }) {
  return (
    <div ref={columnRef} className={className} style={style}>
      {blocks.map((block) => (
        <div key={block.key} className="rs-block">
          {block.node}
        </div>
      ))}
    </div>
  );
}
