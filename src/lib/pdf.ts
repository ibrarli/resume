import type { DynamicSection, ResumeData, SectionItem, SectionType } from '../types';
import { blankResume, bulletPattern, newId } from './resume';

/** One line of a PDF. `right` is text set apart at the end of the line, such as dates. */
export interface PdfLine {
  text: string;
  right: string;
}

/** Reads the text of a PDF, line by line. The PDF never leaves the browser. */
export async function readPdfLines(file: File): Promise<PdfLine[]> {
  // Loaded only when someone imports a PDF, because it is larger than the rest of the app.
  const [pdfjs, { default: workerSrc }] = await Promise.all([import('pdfjs-dist'), import('pdfjs-dist/build/pdf.worker.min.mjs?url')]);
  pdfjs.GlobalWorkerOptions.workerSrc = workerSrc;
  const task = pdfjs.getDocument({ data: await file.arrayBuffer() });
  const pdf = await task.promise;
  const lines: PdfLine[] = [];

  for (let number = 1; number <= pdf.numPages; number++) {
    const { items } = await (await pdf.getPage(number)).getTextContent();
    let line: { y: number; end: number; size: number; parts: string[] } | null = null;
    const flush = () => {
      if (!line) return;
      const [first = '', ...rest] = line.parts.map((part) => part.replace(/\s+/g, ' ').trim()).filter(Boolean);
      if (first) lines.push({ text: first, right: rest.join(' ') });
      line = null;
    };

    // Items come in drawing order, which keeps the columns of a two-column resume apart.
    for (const item of items) {
      if (!('str' in item) || !item.str.trim()) continue;
      const [, , , size, x, y] = item.transform as number[];
      const sameLine = line && Math.abs(line.y - y) < Math.max(line.size, size) * 0.5 && x >= line.end - size;
      if (!line || !sameLine) {
        flush();
        line = { y, end: x, size, parts: [''] };
      }
      const gap = x - line.end;
      if (gap > size * 2.5) line.parts.push('');
      else if (gap > size * 0.15) line.parts[line.parts.length - 1] += ' ';
      line.parts[line.parts.length - 1] += item.str;
      line.end = x + item.width;
    }
    flush();
  }
  await task.destroy();
  return lines;
}

const headings: [RegExp, SectionType | 'summary'][] = [
  [/^((professional|executive|career) )?(summary|profile|objective)$|^about( me)?$/i, 'summary'],
  [/^((professional|work|relevant) )?(experience|history)$|^(employment|work)( history)?$/i, 'experience'],
  [/^education( (and|&) .+)?$|^academic .+$/i, 'education'],
  [/^((personal|selected|key) )?projects$/i, 'projects'],
  [/^((technical|key|core|professional) )?(skills|competencies)( (and|&) .+)?$/i, 'skills'],
  [/^(honou?rs|awards|achievements)( (and|&) .+)?$/i, 'awards'],
  [/^(licen[sc]es (and|&) )?certifi(cations?|cates?)( (and|&) .+)?$/i, 'certifications'],
  [/^languages?$/i, 'languages'],
  [/^(volunteering|volunteer experience|publications|references|interests|hobbies|additional section|courses|training)$/i, 'custom'],
];

const month = '(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\\.?';
const datePoint = `(?:(?:${month}|\\d{1,2}/)\\s*)?(?:19|20)\\d{2}`;
const datePattern = new RegExp(`(${datePoint})(?:\\s*(?:-|–|—|to)\\s*(${datePoint}|present|current|now|ongoing))?$`, 'i');

function cleanDate(value = '') {
  if (/^(present|current|now|ongoing)$/i.test(value)) return 'Present';
  const year = value.match(/\d{4}$/)?.[0] ?? '';
  const name = value.match(/^[a-z]{3}/i)?.[0];
  return name ? `${name[0].toUpperCase()}${name.slice(1).toLowerCase()} ${year}` : year;
}

const platforms: [RegExp, string][] = [
  [/linkedin\.com\/\S+/i, 'LinkedIn'],
  [/github\.com\/\S+/i, 'GitHub'],
  [/gitlab\.com\/\S+/i, 'GitLab'],
  [/behance\.net\/\S+/i, 'Behance'],
  [/dribbble\.com\/\S+/i, 'Dribbble'],
];

/** Best guess at a resume's structure from its text. People check the result in the editor. */
export function parseResume(lines: PdfLine[]): ResumeData {
  const resume = blankResume();
  const info = resume.personalInfo;
  const findHeading = (line: PdfLine) => (line.right ? undefined : headings.find(([pattern]) => pattern.test(line.text.replace(/:$/, '').trim()))?.[1]);

  const firstHeading = lines.findIndex(findHeading);
  const intro = lines.slice(0, firstHeading === -1 ? 12 : firstHeading);
  const introText = intro.map((line) => `${line.text} ${line.right}`).join('\n');

  info.email = introText.match(/[\w.+-]+@[\w-]+(\.[\w-]+)+/)?.[0] ?? '';
  info.phone = introText.match(/\+?\(?\d[\d\s().-]{7,17}\d/)?.[0].trim() ?? '';
  for (const [pattern, platform] of platforms) {
    const url = introText.match(pattern)?.[0];
    if (url) info.links.push({ id: newId(), platform, url });
  }

  // What is left in the intro, once the contact details are out, is the name, the job title and the place.
  const rest = intro
    .flatMap((line) => [line.text, line.right].flatMap((part) => part.split(/\s*[•|·]\s*/)))
    .map((part) => part.trim())
    .filter((part) => part && !part.includes('@') && part !== info.phone && !platforms.some(([pattern]) => pattern.test(part)));
  const isUrl = (part: string) => /^(https?:\/\/)?[\w-]+(\.[\w-]+)+(\/\S*)?$/i.test(part);
  const website = rest.find(isUrl);
  if (website) info.website = website;
  const words = rest.filter((part) => !isUrl(part) && !/^\W*$/.test(part));
  info.fullName = words.shift() ?? '';
  const place = words.findIndex((part) => /^[\p{L} .'-]+, ?[\p{L} .'-]+$/u.test(part) && part.length < 50);
  if (place !== -1) info.location = words.splice(place, 1)[0];
  info.title = words.shift() ?? '';

  if (firstHeading === -1) {
    resume.summary = lines
      .slice(intro.length)
      .map((line) => line.text)
      .join(' ');
    return resume;
  }

  let section: DynamicSection | null = null;
  let item: SectionItem | null = null;
  let lastWasBullet = false;
  const addItem = (title: string) => {
    item = { id: newId(), title, formatMode: 'paragraph' };
    section!.items.push(item);
    lastWasBullet = false;
    return item;
  };

  for (let index = firstHeading; index < lines.length; index++) {
    const line = lines[index];
    const heading = findHeading(line);
    if (heading === 'summary') {
      section = null;
      continue;
    }
    if (heading) {
      section = { id: newId(), title: line.text.replace(/:$/, ''), type: heading, items: [] };
      resume.sections.push(section);
      item = null;
      continue;
    }
    if (!section) {
      resume.summary = `${resume.summary} ${line.text} ${line.right}`.trim();
      continue;
    }

    if (section.type === 'skills' || section.type === 'languages') {
      const full = `${line.text} ${line.right}`.trim().replace(bulletPattern, '');
      const [, name, values] = full.match(/^([^:–]{1,40})(?::|\s–)\s+(.+)$/) ?? [];
      const last: SectionItem | undefined = section.items[section.items.length - 1];
      if (name) addItem(name).subtitle = values;
      else if (section.type === 'languages') addItem(full);
      else if (last?.subtitle) last.subtitle += ` ${full}`;
      else addItem('').subtitle = full;
      continue;
    }

    const isBullet = bulletPattern.test(line.text) || /^[•●▪◦‣]/.test(line.text);
    const text = line.text.replace(/^[•●▪◦‣]\s*/, '').replace(bulletPattern, '');
    const whole = `${text} ${line.right}`.trim();
    const date = whole.length < 140 && !isBullet ? whole.match(datePattern) : null;
    const current = item as SectionItem | null;

    if (isBullet) {
      const target = current ?? addItem('');
      target.formatMode = 'bullets';
      target.description = [target.description, whole].filter(Boolean).join('\n');
      lastWasBullet = true;
    } else if (date && current && !current.startDate && !current.endDate && !current.description && !line.right) {
      // The date sits on its own line, under the title.
      setDates(current, date);
      const before = whole.slice(0, date.index).replace(/[\s|,–-]+$/, '');
      if (before && !current.subtitle) current.subtitle = before;
    } else if (date) {
      setDates(addItem(whole.slice(0, date.index).replace(/[\s|,(–-]+$/, '')), date);
    } else if (!current) {
      addItem(text).location = line.right || undefined;
    } else if (!current.subtitle && !current.description) {
      current.subtitle = text;
      if (line.right) current.location = line.right;
    } else if (lastWasBullet || (current.description && !startsNewItem(lines, index))) {
      current.description = `${current.description ?? ''} ${whole}`.trim();
    } else if (!current.description) {
      if (isUrl(whole)) current.link = whole;
      else current.description = whole;
    } else {
      addItem(text);
    }
  }
  return resume;
}

function setDates(item: SectionItem, [, start, end]: RegExpMatchArray) {
  if (end) item.startDate = cleanDate(start);
  item.endDate = cleanDate(end ?? start);
}

/** A short line with no full stop, after a finished sentence, is more likely a new title than wrapped text. */
function startsNewItem(lines: PdfLine[], index: number) {
  const text = lines[index].text;
  const previous = lines[index - 1]?.text ?? '';
  return text.length < 60 && !/[.,;]$/.test(text) && /[.!?]$/.test(previous);
}
