import { Award, BookOpen, Briefcase, Folder, GraduationCap, Heart, Languages, Layers, Sparkle, Trophy, Users, Wrench } from 'apen-icons';
import type { SectionType } from '../types';

export const sectionIcons: Record<SectionType, typeof Award> = {
  experience: Briefcase,
  education: GraduationCap,
  projects: Folder,
  skills: Wrench,
  awards: Trophy,
  certifications: Award,
  languages: Languages,
  custom: Layers,
};

/** The sections offered under "Add a section". */
export const sectionPresets: { label: string; title: string; type: SectionType; icon: typeof Award }[] = [
  { label: 'Experience', title: 'Professional Experience', type: 'experience', icon: Briefcase },
  { label: 'Education', title: 'Education', type: 'education', icon: GraduationCap },
  { label: 'Skills', title: 'Skills', type: 'skills', icon: Wrench },
  { label: 'Projects', title: 'Projects', type: 'projects', icon: Folder },
  { label: 'Certifications', title: 'Certifications', type: 'certifications', icon: Award },
  { label: 'Awards', title: 'Honors & Awards', type: 'awards', icon: Trophy },
  { label: 'Languages', title: 'Languages', type: 'languages', icon: Languages },
  { label: 'Volunteering', title: 'Volunteering', type: 'custom', icon: Heart },
  { label: 'Publications', title: 'Publications', type: 'custom', icon: BookOpen },
  { label: 'References', title: 'References', type: 'custom', icon: Users },
  { label: 'Interests', title: 'Interests', type: 'custom', icon: Sparkle },
  { label: 'Custom section', title: 'Additional Section', type: 'custom', icon: Layers },
];

/** What each section's fields are called in the editor. */
export const fieldLabels: Record<SectionType, { title: string; subtitle: string; titleHint: string; subtitleHint: string }> = {
  experience: { title: 'Job title', subtitle: 'Company', titleHint: 'Product Designer', subtitleHint: 'Acme Ltd' },
  education: { title: 'Degree or course', subtitle: 'School', titleHint: 'BS Computer Science', subtitleHint: 'University of Karachi' },
  projects: { title: 'Project name', subtitle: 'Tools used', titleHint: 'Clinic booking app', subtitleHint: 'React, Node.js' },
  skills: { title: 'Group (optional)', subtitle: 'Skills', titleHint: 'Design', subtitleHint: 'Figma, prototyping, user research' },
  awards: { title: 'Award', subtitle: 'Given by', titleHint: 'First place, coding competition', subtitleHint: 'University of Karachi' },
  certifications: { title: 'Certificate', subtitle: 'Issued by', titleHint: 'Solutions Architect', subtitleHint: 'AWS' },
  languages: { title: 'Language', subtitle: 'Level', titleHint: 'English', subtitleHint: 'Fluent' },
  custom: { title: 'Title', subtitle: 'Subtitle (optional)', titleHint: '', subtitleHint: '' },
};

export const isInline = (type: SectionType) => type === 'skills' || type === 'languages';
