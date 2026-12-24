export type FontId = 'sans' | 'jakarta' | 'serif' | 'mono';

export interface Template {
  id: string;
  name: string;
  layout: 'single' | 'sidebar';
  align: 'left' | 'center';
  font: FontId;
  accent: string;
  /** How the name block at the top looks. */
  header: 'rule' | 'thick-rule' | 'band' | 'bar';
  /** How section headings look. */
  heading: 'upper' | 'title' | 'thick';
  dense?: boolean;
}

/** Ids are saved in people's browsers, so keep them when you rename a template. */
export const templates: Template[] = [
  { id: 'minimalist', name: 'Classic', layout: 'single', align: 'center', font: 'sans', accent: '#171717', header: 'rule', heading: 'upper' },
  { id: 'left-aligned', name: 'Clean left', layout: 'single', align: 'left', font: 'sans', accent: '#171717', header: 'rule', heading: 'upper' },
  { id: 'apen', name: 'Apen', layout: 'single', align: 'left', font: 'jakarta', accent: '#c2410c', header: 'bar', heading: 'title' },
  { id: 'colorful', name: 'Indigo band', layout: 'single', align: 'left', font: 'sans', accent: '#4338ca', header: 'band', heading: 'upper' },
  { id: 'modern', name: 'Modern serif', layout: 'single', align: 'center', font: 'serif', accent: '#0f172a', header: 'rule', heading: 'upper' },
  { id: 'compact', name: 'Compact', layout: 'single', align: 'left', font: 'sans', accent: '#171717', header: 'rule', heading: 'upper', dense: true },
  { id: 'emerald-executive', name: 'Emerald', layout: 'single', align: 'left', font: 'sans', accent: '#047857', header: 'thick-rule', heading: 'upper' },
  { id: 'slate-sidebar', name: 'Sidebar', layout: 'sidebar', align: 'left', font: 'sans', accent: '#334155', header: 'rule', heading: 'upper' },
  { id: 'warm-editorial', name: 'Editorial', layout: 'single', align: 'left', font: 'serif', accent: '#78350f', header: 'rule', heading: 'title' },
  { id: 'tech-minimal', name: 'Mono', layout: 'single', align: 'left', font: 'mono', accent: '#171717', header: 'thick-rule', heading: 'thick' },
  { id: 'royal-accent', name: 'Royal', layout: 'single', align: 'left', font: 'sans', accent: '#0369a1', header: 'bar', heading: 'upper' },
];

export const fonts: Record<FontId, { name: string; family: string; wordSpacing?: string }> = {
  sans: { name: 'Inter', family: "'Inter', 'Helvetica Neue', Arial, sans-serif" },
  // Its space is so narrow that some PDF readers, and so some hiring software, would join words together.
  jakarta: { name: 'Plus Jakarta Sans', family: "'Plus Jakarta Sans', 'Helvetica Neue', Arial, sans-serif", wordSpacing: '0.08em' },
  serif: { name: 'Source Serif', family: "'Source Serif 4', Georgia, 'Times New Roman', serif" },
  mono: { name: 'JetBrains Mono', family: "'JetBrains Mono', Menlo, Consolas, monospace" },
};

/** All dark enough to read as text on white. */
export const accents = [
  { name: 'Black', value: '#171717' },
  { name: 'Orange', value: '#c2410c' },
  { name: 'Blue', value: '#0369a1' },
  { name: 'Indigo', value: '#4338ca' },
  { name: 'Green', value: '#047857' },
  { name: 'Red', value: '#b91c1c' },
  { name: 'Brown', value: '#78350f' },
  { name: 'Slate', value: '#334155' },
];

export const sizes = { small: 0.92, medium: 1, large: 1.08 };

export const papers = {
  a4: { name: 'A4', width: 793, height: 1122, css: 'A4' },
  letter: { name: 'US Letter', width: 816, height: 1056, css: 'letter' },
};

export interface Settings {
  template: string;
  /** null uses the template's own colour. */
  accent: string | null;
  /** null uses the template's own font. */
  font: FontId | null;
  size: keyof typeof sizes;
  paper: keyof typeof papers;
}

export const defaultSettings: Settings = { template: 'minimalist', accent: null, font: null, size: 'medium', paper: 'a4' };

export const findTemplate = (id: string) => templates.find((template) => template.id === id) ?? templates[0];

export function normalizeSettings(value: unknown): Settings {
  const raw = (value && typeof value === 'object' ? value : {}) as Partial<Settings>;
  return {
    template: findTemplate(String(raw.template)).id,
    accent: accents.some((accent) => accent.value === raw.accent) ? raw.accent! : null,
    font: raw.font && raw.font in fonts ? raw.font : null,
    size: raw.size && raw.size in sizes ? raw.size : 'medium',
    paper: raw.paper && raw.paper in papers ? raw.paper : 'a4',
  };
}
