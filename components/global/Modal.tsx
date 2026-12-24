import { useEffect, useRef, type ReactNode } from 'react';
import { X } from 'apen-icons';
import { button } from '../../src/lib/ui';

/** A dialog built on the native <dialog>, which handles focus and the Escape key. */
export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={onClose}
      onClick={(event) => event.target === ref.current && onClose()}
      className="m-auto w-[calc(100%-2rem)] max-w-md animate-fade-in rounded-3xl bg-popover text-popover-foreground shadow-xl backdrop:bg-black/50 backdrop:backdrop-blur-sm"
    >
      <div className="flex flex-col gap-4 p-6">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-lg font-bold">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className={button({ variant: 'ghost', size: 'icon-sm' })}>
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
