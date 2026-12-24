import type { ResumeData } from '../types';
import { parseResume, readPdfLines } from './pdf';
import { isBlank, normalizeResume } from './resume';

const PHOTO_SIZE = 320;

/** Crops a photo to a small square, so it fits in the browser's storage. */
export async function readPhoto(file: File) {
  const image = await createImageBitmap(file);
  const side = Math.min(image.width, image.height);
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = PHOTO_SIZE;
  const context = canvas.getContext('2d')!;
  // JPEG has no transparency, so a see-through PNG gets a white background instead of black.
  context.fillStyle = '#fff';
  context.fillRect(0, 0, PHOTO_SIZE, PHOTO_SIZE);
  context.drawImage(image, (image.width - side) / 2, (image.height - side) / 2, side, side, 0, 0, PHOTO_SIZE, PHOTO_SIZE);
  image.close();
  return canvas.toDataURL('image/jpeg', 0.88);
}

/** Opens a PDF resume or a backup file. Throws a message that can be shown to the person. */
export async function readResumeFile(file: File): Promise<ResumeData> {
  if (/\.json$/i.test(file.name) || file.type === 'application/json') {
    let resume: ResumeData | null = null;
    try {
      resume = normalizeResume(JSON.parse(await file.text()));
    } catch {
      // Falls through to the message below.
    }
    if (!resume) throw new Error('That file is not an Apen Resume backup.');
    return resume;
  }

  let resume: ResumeData;
  try {
    resume = parseResume(await readPdfLines(file));
  } catch {
    throw new Error('That file could not be opened. Choose a PDF or an Apen Resume backup.');
  }
  if (isBlank(resume)) throw new Error('No text was found in that PDF. It may be a scan or a picture.');
  return resume;
}

export function downloadFile(name: string, content: string, type: string) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([content], { type }));
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

/** A tidy file name such as "Sara Ahmed Resume". */
export const resumeFileName = (fullName: string) => `${fullName.replace(/[\\/:*?"<>|]/g, '').trim()} Resume`.trim();
