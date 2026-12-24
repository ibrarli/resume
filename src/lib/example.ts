import { normalizeResume } from './resume';

/** A made-up person, so people can see a finished resume before they start. */
export const exampleResume = () =>
  normalizeResume({
    personalInfo: {
      fullName: 'Sara Ahmed',
      title: 'Product Designer',
      email: 'sara.ahmed@example.com',
      phone: '+92 300 0000000',
      location: 'Karachi, Pakistan',
      website: 'https://sara.example.com',
      links: [{ platform: 'LinkedIn', url: 'linkedin.com/in/example' }],
    },
    summary:
      'Product designer with 6 years of experience in retail and healthcare software. I turn research into simple interfaces and work closely with engineers from first sketch to release.',
    sections: [
      {
        type: 'experience',
        title: 'Professional Experience',
        items: [
          {
            title: 'Senior Product Designer',
            subtitle: 'Example Retail',
            location: 'Karachi, Pakistan',
            startDate: 'Mar 2022',
            endDate: 'Present',
            formatMode: 'bullets',
            description:
              'Redesigned the checkout and raised completed orders by 18%.\nBuilt a design system that 4 teams now use.\nRan 30 customer interviews that shaped the yearly roadmap.',
          },
          {
            title: 'Product Designer',
            subtitle: 'Example Health',
            location: 'Lahore, Pakistan',
            startDate: 'Jun 2019',
            endDate: 'Feb 2022',
            formatMode: 'bullets',
            description: 'Designed the booking app used by 25 clinics.\nCut the steps to book a visit from 9 to 4.',
          },
        ],
      },
      {
        type: 'education',
        title: 'Education',
        items: [{ title: 'Bachelor of Design', subtitle: 'Example University', location: 'Karachi, Pakistan', startDate: '2015', endDate: '2019' }],
      },
      {
        type: 'skills',
        title: 'Skills',
        items: [
          { title: 'Design', subtitle: 'Figma, prototyping, design systems, accessibility' },
          { title: 'Research', subtitle: 'Interviews, usability testing, surveys' },
        ],
      },
      {
        type: 'languages',
        title: 'Languages',
        items: [
          { title: 'English', subtitle: 'Fluent' },
          { title: 'Urdu', subtitle: 'Native' },
        ],
      },
    ],
  })!;
