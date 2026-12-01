/** The page sections in order. `id` is both the anchor and the section's `id`. */
export const sections = [
  { id: 'about', navLabel: 'About', heading: 'About' },
  { id: 'projects', navLabel: 'Projects', heading: 'Projects' },
  {
    id: 'experience',
    navLabel: 'Experience',
    heading: 'Experience & Education',
  },
  { id: 'skills', navLabel: 'Skills', heading: 'Skills' },
  { id: 'contact', navLabel: 'Contact', heading: 'Contact' },
] as const;

export type SectionInfo = (typeof sections)[number];
