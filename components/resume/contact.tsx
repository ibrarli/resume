import type { ReactNode } from 'react';
import { displayUrl, toHref } from '../../src/lib/resume';
import type { PersonalInfo } from '../../src/types';

/** Every contact detail that is filled in, as a link where it can be one. */
export function contactParts(info: PersonalInfo) {
  const parts: { key: string; node: ReactNode }[] = [];
  if (info.location) parts.push({ key: 'location', node: info.location });
  if (info.email) parts.push({ key: 'email', node: <a href={`mailto:${info.email}`}>{info.email}</a> });
  if (info.phone) parts.push({ key: 'phone', node: <a href={`tel:${info.phone.replace(/[^+\d]/g, '')}`}>{info.phone}</a> });
  const urls = [{ id: 'website', url: info.website }, ...info.links];
  for (const { id, url } of urls) {
    if (url.trim()) parts.push({ key: id, node: <a href={toHref(url.trim())}>{displayUrl(url.trim())}</a> });
  }
  return parts;
}
