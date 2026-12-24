import { ChevronDown, Copy, Download, FileJson, FileText, FileUp, Trash, FileUser } from 'apen-icons';
import { button } from '../../src/lib/ui';
import { Menu, MenuItem } from './Menu';
import { ThemeToggle } from './ThemeToggle';

interface NavbarProps {
  onImport: () => void;
  onExample: () => void;
  onClear: () => void;
  onPdf: () => void;
  onText: () => void;
  onCopy: () => void;
  onBackup: () => void;
}

/** Floating pill navbar, matching the other Apen sites. */
export function Navbar({ onImport, onExample, onClear, onPdf, onText, onCopy, onBackup }: NavbarProps) {
  return (
    <header className="relative z-40 shrink-0 px-4 pt-4 pb-2 md:px-6">
      <nav className="flex h-14 items-center justify-between gap-2 rounded-full bg-card pr-2 pl-3 shadow-soft sm:pl-4">
        <a href="https://tools.apenapps.com" className="flex min-w-0 items-center gap-2 sm:gap-2.5" aria-label="Apen Resume, part of Apen Tools">
          <img src="/logo/apen-resume-light.svg" alt="" width={32} height={32} className="size-8 dark:hidden" />
          <img src="/logo/apen-resume-dark.svg" alt="" width={32} height={32} className="hidden size-8 dark:block" />
          <span className="truncate font-heading text-base font-bold tracking-tight max-[359px]:hidden sm:text-lg">
            Apen <span className="text-brand-gradient">Resume</span>
          </span>
        </a>

        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <ThemeToggle />
          <Menu
            label="Your resume file"
            triggerClass={button({ variant: 'secondary', size: 'sm', className: 'h-10' })}
            trigger={
              <>
                <FileText /> <span className="max-sm:hidden">File</span> <ChevronDown className="size-3.5 max-sm:hidden" />
              </>
            }
          >
            <MenuItem icon={FileUp} title="Import" hint="From a PDF or a backup file" onClick={onImport} />
            <MenuItem icon={FileUser} title="Show an example" hint="Fill in a sample resume" onClick={onExample} />
            <MenuItem icon={FileJson} title="Save a backup" hint="To edit later or on another device" onClick={onBackup} />
            <MenuItem icon={Copy} title="Copy as text" hint="To paste into job forms" onClick={onCopy} />
            <MenuItem icon={FileText} title="Download as text" hint="A plain .txt file" onClick={onText} />
            <MenuItem icon={Trash} title="Clear everything" onClick={onClear} className="text-destructive" />
          </Menu>
          <button type="button" onClick={onPdf} aria-label="Download PDF" className={button({ size: 'sm', className: 'h-10 px-4 sm:px-5' })}>
            <Download /> <span><span className="max-sm:hidden">Download </span>PDF</span>
          </button>
        </div>
      </nav>
    </header>
  );
}
