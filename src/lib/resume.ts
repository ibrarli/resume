import { sectionTypes, type DynamicSection, type LinkItem, type ResumeData, type SectionItem, type SectionType } from '../types';

export const newId = () => crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;

export const blankResume = (): ResumeData => ({
  personalInfo: { fullName: '', title: '', email: '', phone: '', location: '', website: '', links: [] },
  summary: '',
  sections: [],
});

export const isBlank = ({ personalInfo: { links, ...fields }, summary, sections }: ResumeData) =>
  !summary && !sections.length && !links.length && !Object.values(fields).some(Boolean);

export const defaultFormat = (type: SectionType) => (type === 'experience' || type === 'awards' ? 'bullets' : 'paragraph');

export const newItem = (type: SectionType): SectionItem => ({ id: newId(), title: '', formatMode: defaultFormat(type) });

const text = (value: unknown) => (typeof value === 'string' ? value : '');
const list = (value: unknown): Record<string, unknown>[] =>
  Array.isArray(value) ? value.filter((entry) => entry && typeof entry === 'object') : [];

/** Turns saved or imported data of any shape into a valid resume, or null if it is not a resume at all. */
export function normalizeResume(value: unknown): ResumeData | null {
  if (!value || typeof value !== 'object') return null;
  const raw = value as Record<string, unknown>;
  if (!raw.personalInfo || typeof raw.personalInfo !== 'object') return null;
  const info = raw.personalInfo as Record<string, unknown>;
  const photo = text(info.photo);

  return {
    personalInfo: {
      fullName: text(info.fullName),
      title: text(info.title),
      email: text(info.email),
      phone: text(info.phone),
      location: text(info.location),
      website: text(info.website),
      links: list(info.links).map((link): LinkItem => ({ id: newId(), platform: text(link.platform), url: text(link.url) })),
      ...(photo.startsWith('data:image/') && { photo }),
    },
    summary: text(raw.summary),
    sections: list(raw.sections).map((section): DynamicSection => {
      const type = sectionTypes.find((name) => name === section.type) ?? 'custom';
      return {
        id: newId(),
        title: text(section.title),
        type,
        items: list(section.items).map((item) => ({
          id: newId(),
          title: text(item.title),
          subtitle: text(item.subtitle),
          startDate: text(item.startDate),
          endDate: text(item.endDate),
          location: text(item.location),
          link: text(item.link),
          description: text(item.description),
          formatMode: item.formatMode === 'bullets' || item.formatMode === 'paragraph' ? item.formatMode : defaultFormat(type),
        })),
      };
    }),
  };
}

export const bulletPattern = /^\s*[•●▪◦‣·*-]\s+/;

/** The description as separate lines, without typed bullet characters. */
export const descriptionLines = (item: SectionItem) =>
  (item.description ?? '')
    .split('\n')
    .map((line) => (item.formatMode === 'bullets' ? line.replace(bulletPattern, '') : line).trim())
    .filter(Boolean);

export const itemHasContent = (item: SectionItem) =>
  [item.title, item.subtitle, item.description, item.startDate, item.endDate, item.location, item.link].some((value) => value?.trim());

export const dateRange = ({ startDate, endDate }: SectionItem) => [startDate, endDate].filter(Boolean).join(' – ');

/** A safe link target: anything that is not http(s) becomes https. */
export const toHref = (url: string) => (/^https?:\/\//i.test(url) ? url : `https://${url}`);
export const displayUrl = (url: string) => url.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '');

export const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function parseDate(value = '') {
  const [, month = '', year = ''] = value.match(/^(?:([A-Z][a-z]{2}) )?(\d{4})?$/) ?? [];
  return { month, year };
}

export function datesAreReversed({ startDate, endDate }: SectionItem) {
  const start = parseDate(startDate);
  const end = parseDate(endDate);
  if (!start.year || !end.year) return false;
  if (start.year !== end.year) return start.year > end.year;
  return Boolean(start.month && end.month) && months.indexOf(start.month) > months.indexOf(end.month);
}

/** Plain text for job forms that ask you to paste a resume. */
export function toPlainText({ personalInfo: info, summary, sections }: ResumeData) {
  const contact = [info.location, info.email, info.phone, info.website && displayUrl(info.website)].filter(Boolean).join(' | ');
  const links = info.links.filter((link) => link.url).map((link) => [link.platform, link.url].filter(Boolean).join(': '));
  const blocks = [[info.fullName, info.title, contact, ...links].filter(Boolean).join('\n')];
  if (summary.trim()) blocks.push(`PROFESSIONAL SUMMARY\n${summary.trim()}`);

  for (const section of sections) {
    const items = section.items.filter(itemHasContent);
    if (!items.length) continue;
    const inline = section.type === 'skills' || section.type === 'languages';
    const entries = items.map((item) => {
      if (inline) return [item.title, item.subtitle].filter(Boolean).join(': ');
      const lines = descriptionLines(item).map((line) => (item.formatMode === 'bullets' ? `- ${line}` : line));
      return [
        [item.title, item.subtitle].filter(Boolean).join(', '),
        [dateRange(item), item.location, item.link].filter(Boolean).join(' | '),
        ...lines,
      ]
        .filter(Boolean)
        .join('\n');
    });
    blocks.push(`${section.title.toUpperCase()}\n${entries.join(inline ? '\n' : '\n\n')}`);
  }
  return `${blocks.join('\n\n')}\n`;
}
