import { useEffect, useMemo, useRef, useState } from 'react';
import { Eye, Pencil } from 'apen-icons';
import { Editor } from '../components/editor/Editor';
import { Modal } from '../components/global/Modal';
import { Navbar } from '../components/global/Navbar';
import { DesignBar } from '../components/resume/DesignBar';
import { Preview } from '../components/resume/Preview';
import { PrintCopy } from '../components/resume/PrintCopy';
import { useResume } from '../components/resume/useResume';
import { checkResume } from './lib/checks';
import { exampleResume } from './lib/example';
import { downloadFile, readResumeFile, resumeFileName } from './lib/files';
import { blankResume, isBlank, toPlainText } from './lib/resume';
import { loadResume, loadSettings, saveResume, saveSettings } from './lib/storage';
import { button, cn } from './lib/ui';
import type { ResumeData } from './types';

interface Toast {
  id: number;
  message: string;
  /** The resume to go back to, for changes that can be undone. */
  undo?: ResumeData;
}

export default function App() {
  const [data, setData] = useState(loadResume);
  const [settings, setSettings] = useState(loadSettings);
  const [tab, setTab] = useState<'edit' | 'preview'>('edit');
  const [toast, setToast] = useState<Toast | null>(null);
  const [saveFailed, setSaveFailed] = useState(false);
  /** An action waiting for the person to agree to replace their resume. */
  const [replacing, setReplacing] = useState<{ title: string; next: ResumeData; message: string } | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  const { pages, measure, pageCount, paper } = useResume(data, settings);
  const checks = useMemo(() => checkResume(data, pageCount), [data, pageCount]);

  const notify = (message: string, undo?: ResumeData) => setToast({ id: Date.now(), message, undo });

  useEffect(() => {
    // Waits for a pause in typing before saving.
    const save = () => setSaveFailed(!saveResume(data));
    const timer = setTimeout(save, 250);
    const saveNow = () => saveResume(data);
    window.addEventListener('pagehide', saveNow);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('pagehide', saveNow);
    };
  }, [data]);

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), toast.undo ? 8000 : 5000);
    return () => clearTimeout(timer);
  }, [toast]);

  // Browsers suggest the page title as the PDF's file name.
  useEffect(() => {
    const title = document.title;
    const before = () => {
      document.title = resumeFileName(data.personalInfo.fullName);
    };
    const after = () => {
      document.title = title;
    };
    window.addEventListener('beforeprint', before);
    window.addEventListener('afterprint', after);
    return () => {
      after();
      window.removeEventListener('beforeprint', before);
      window.removeEventListener('afterprint', after);
    };
  }, [data.personalInfo.fullName]);

  const replaceWith = (next: ResumeData, title: string, message: string) => {
    if (isBlank(data)) {
      setData(next);
      notify(message);
    } else {
      setReplacing({ title, next, message });
    }
  };

  const importFile = async (file?: File) => {
    if (!file) return;
    notify('Reading your file…');
    try {
      const next = await readResumeFile(file);
      setToast(null);
      replaceWith(next, 'Replace your resume?', 'Imported. Check each section, because PDFs do not always read perfectly.');
    } catch (error) {
      notify(error instanceof Error ? error.message : 'That file could not be opened.');
    }
  };

  const fileName = resumeFileName(data.personalInfo.fullName);

  const downloadPdf = async () => {
    if (isBlank(data)) return notify('Add your details first, then download your PDF.');
    await document.fonts.ready;
    notify('In the print window, choose “Save as PDF”.');
    window.print();
  };

  const copyText = async () => {
    try {
      await navigator.clipboard.writeText(toPlainText(data));
      notify('Copied. Paste it into any job form.');
    } catch {
      notify('Your browser blocked copying. Use “Download as text” instead.');
    }
  };

  return (
    <div className="flex h-dvh flex-col overflow-hidden">
      <Navbar
        onImport={() => fileInput.current?.click()}
        onExample={() => replaceWith(exampleResume(), 'Replace your resume?', 'This is an example. Change anything to make it yours.')}
        onClear={() => replaceWith(blankResume(), 'Clear everything?', 'Your resume was cleared.')}
        onPdf={() => void downloadPdf()}
        onText={() => downloadFile(`${fileName}.txt`, toPlainText(data), 'text/plain')}
        onCopy={() => void copyText()}
        onBackup={() => downloadFile(`${fileName} backup.json`, JSON.stringify(data, null, 2), 'application/json')}
      />
      <input
        ref={fileInput}
        type="file"
        accept=".pdf,.json,application/pdf,application/json"
        hidden
        onChange={(event) => {
          void importFile(event.target.files?.[0]);
          event.target.value = '';
        }}
      />

      {saveFailed && (
        <p role="alert" className="mx-4 mb-2 rounded-full bg-destructive/10 px-4 py-2 text-center text-sm font-semibold text-destructive md:mx-6">
          Your browser could not save your changes. Save a backup from the File menu before you close this page.
        </p>
      )}

      <main className="grid min-h-0 flex-1 md:grid-cols-2">
        <div className={cn('scrollbar-soft overflow-y-auto px-4 pt-2 pb-24 md:pr-3 md:pb-6 md:pl-6', tab !== 'edit' && 'max-md:hidden')}>
          <Editor
            data={data}
            checks={checks}
            onChange={setData}
            onRemove={(next, message) => {
              setData(next);
              notify(message, data);
            }}
            onImport={() => fileInput.current?.click()}
            onExample={() => replaceWith(exampleResume(), 'Replace your resume?', 'This is an example. Change anything to make it yours.')}
            onError={notify}
          />
        </div>
        <div className={cn('flex min-h-0 min-w-0 flex-col gap-4 px-4 pt-2 md:pr-6 md:pl-3', tab !== 'preview' && 'max-md:hidden')}>
          <DesignBar settings={settings} onChange={setSettings} pageCount={pageCount} />
          <div className="scrollbar-soft min-h-0 flex-1 overflow-y-auto pb-24 md:pb-6">
            <Preview pages={pages} width={paper.width} height={paper.height} />
          </div>
        </div>
      </main>

      <div role="group" aria-label="View" className="fixed bottom-4 left-1/2 z-30 flex -translate-x-1/2 gap-1 rounded-full bg-card p-1.5 shadow-xl md:hidden">
        {(
          [
            ['edit', 'Edit', Pencil],
            ['preview', 'Preview', Eye],
          ] as const
        ).map(([id, label, Icon]) => (
          <button
            key={id}
            type="button"
            aria-pressed={tab === id}
            onClick={() => setTab(id)}
            className={cn(
              'inline-flex h-10 items-center gap-2 rounded-full px-5 text-sm font-semibold transition-colors outline-none focus-visible:ring-4 focus-visible:ring-ring/25',
              tab === id ? 'bg-foreground text-background' : 'text-muted-foreground',
            )}
          >
            <Icon className="size-4" /> {label}
          </button>
        ))}
      </div>

      <div aria-live="polite" className="pointer-events-none fixed inset-x-4 bottom-20 z-50 flex justify-center md:bottom-6">
        {toast && (
          <div key={toast.id} className="pointer-events-auto flex animate-fade-in items-center gap-3 rounded-full bg-foreground py-2 pr-2 pl-5 text-sm font-medium text-background shadow-xl">
            <span className="py-1.5">{toast.message}</span>
            <button
              type="button"
              onClick={() => {
                if (toast.undo) setData(toast.undo);
                setToast(null);
              }}
              className="rounded-full bg-background/15 px-3.5 py-1.5 font-semibold outline-none hover:bg-background/25 focus-visible:ring-4 focus-visible:ring-ring/40"
            >
              {toast.undo ? 'Undo' : 'OK'}
            </button>
          </div>
        )}
      </div>

      {replacing && (
        <Modal title={replacing.title} onClose={() => setReplacing(null)}>
          <p className="text-sm leading-relaxed text-muted-foreground">
            The resume you have now will be removed from this browser. To keep a copy, save a backup first.
          </p>
          <div className="flex flex-wrap justify-end gap-2">
            <button type="button" onClick={() => setReplacing(null)} className={button({ variant: 'secondary' })}>
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                setData(replacing.next);
                notify(replacing.message, data);
                setReplacing(null);
              }}
              className={button({ variant: isBlank(replacing.next) ? 'destructive' : 'brand' })}
            >
              {isBlank(replacing.next) ? 'Clear everything' : 'Replace'}
            </button>
          </div>
        </Modal>
      )}

      {measure}
      <PrintCopy pages={pages} paper={paper} />
    </div>
  );
}
