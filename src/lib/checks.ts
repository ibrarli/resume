import type { ResumeData } from '../types';
import { datesAreReversed, descriptionLines, itemHasContent } from './resume';

export interface Check {
  label: string;
  done: boolean;
  hint: string;
}

/** What recruiters and applicant tracking systems look for, checked against the resume. */
export function checkResume({ personalInfo: info, summary, sections }: ResumeData, pageCount: number): Check[] {
  const itemsOf = (...types: string[]) => sections.filter((section) => types.includes(section.type)).flatMap((section) => section.items.filter(itemHasContent));
  const jobs = itemsOf('experience');
  const work = [...jobs, ...itemsOf('projects')];
  const length = summary.trim().length;

  return [
    { label: 'Name and job title', done: Boolean(info.fullName.trim() && info.title.trim()), hint: 'Add your full name and the job title you want.' },
    { label: 'Email and phone', done: /^\S+@\S+\.\S+$/.test(info.email.trim()) && info.phone.replace(/\D/g, '').length >= 7, hint: 'Add a valid email address and a phone number.' },
    { label: 'Short summary', done: length >= 50 && length <= 500, hint: length > 500 ? 'Shorten your summary to under 500 characters.' : 'Write two or three sentences about what you do best.' },
    { label: 'Experience or projects', done: work.length > 0, hint: 'Add at least one job or project.' },
    { label: 'Details for each job', done: work.length > 0 && work.every((item) => descriptionLines(item).length > 0), hint: 'Say what you achieved in each job or project.' },
    { label: 'Results with numbers', done: work.some((item) => /\d/.test(item.description ?? '')), hint: 'Add a number to at least one result, such as “cut costs by 20%”.' },
    { label: 'Dates in order', done: jobs.every((item) => item.startDate) && !sections.some((section) => section.items.some(datesAreReversed)), hint: 'Give every job a start date, and check that no end date comes before it.' },
    { label: 'Education', done: itemsOf('education').length > 0, hint: 'Add your most recent degree or course.' },
    { label: 'Skills', done: itemsOf('skills').some((item) => item.subtitle?.trim()), hint: 'List the skills that the job advert asks for.' },
    { label: 'One or two pages', done: pageCount <= 2, hint: 'Shorten your resume to two pages, or choose a smaller text size.' },
  ];
}
