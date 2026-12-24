import type { ResumeData } from '../types';
import { blankResume, normalizeResume } from './resume';
import { defaultSettings, normalizeSettings, type Settings } from './templates';

// The first two names are from the first version of the app, so saved resumes keep working.
const RESUME_KEY = 'apen_resume_engine_cache';
const OLD_TEMPLATE_KEY = 'apen_resume_engine_theme';
const SETTINGS_KEY = 'apen_resume_settings';
const DESIGN_OPEN_KEY = 'apen_resume_design_open';

const read = (key: string): unknown => {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null');
  } catch {
    return null;
  }
};

const write = (key: string, value: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    // Storage can be full, or unavailable in private windows.
    return false;
  }
};

export const loadResume = () => normalizeResume(read(RESUME_KEY)) ?? blankResume();
export const saveResume = (data: ResumeData) => write(RESUME_KEY, data);

export function loadSettings(): Settings {
  const saved = read(SETTINGS_KEY);
  if (saved) return normalizeSettings(saved);
  try {
    return normalizeSettings({ ...defaultSettings, template: localStorage.getItem(OLD_TEMPLATE_KEY) });
  } catch {
    return defaultSettings;
  }
}
export const saveSettings = (settings: Settings) => write(SETTINGS_KEY, settings);

/** Whether the design panel above the preview is open. It starts open. */
export const loadDesignOpen = () => read(DESIGN_OPEN_KEY) !== false;
export const saveDesignOpen = (open: boolean) => write(DESIGN_OPEN_KEY, open);
