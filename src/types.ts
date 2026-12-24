export interface LinkItem {
  id: string;
  platform: string;
  url: string;
}

export interface PersonalInfo {
  fullName: string;
  title: string;
  email: string;
  phone: string;
  location: string;
  website: string;
  links: LinkItem[];
  /** A small square image as a data URL. */
  photo?: string;
}

export interface SectionItem {
  id: string;
  title: string;
  subtitle?: string;
  startDate?: string;
  endDate?: string;
  location?: string;
  /** A web address for a project or certificate. */
  link?: string;
  description?: string;
  formatMode?: 'paragraph' | 'bullets';
}

export const sectionTypes = ['experience', 'education', 'projects', 'skills', 'awards', 'certifications', 'languages', 'custom'] as const;
export type SectionType = (typeof sectionTypes)[number];

export interface DynamicSection {
  id: string;
  title: string;
  type: SectionType;
  items: SectionItem[];
}

export interface ResumeData {
  personalInfo: PersonalInfo;
  summary: string;
  sections: DynamicSection[];
}
