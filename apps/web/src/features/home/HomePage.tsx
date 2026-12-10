import type { ReactNode } from 'react';
import { pageClass } from '../../components/ui/page';
import { content } from '../../content/content';
import { projects } from '../../content/projects';
import { About } from './components/About';
import { Contact } from './components/Contact';
import { Hero } from './components/Hero';
import { ProjectList } from './components/ProjectList';
import { Section } from './components/Section';
import { SiteHeader } from './components/SiteHeader';
import { SkillGroups } from './components/SkillGroups';
import { Timeline } from './components/Timeline';
import { sections, type SectionInfo } from './sections';
import { useActiveSection } from './useActiveSection';

const MAIN_ID = 'main';
const sectionIds = sections.map((section) => section.id);

const sectionContent: Partial<Record<SectionInfo['id'], ReactNode>> = {
  about: (
    <About
      text={content.profile.about}
      photo={content.profile.photo}
      assetBase={import.meta.env.BASE_URL}
    />
  ),
  projects: (
    <ProjectList projects={projects} assetBase={import.meta.env.BASE_URL} />
  ),
  experience: <Timeline entries={content.timeline} />,
  skills: <SkillGroups groups={content.skills} />,
  contact: (
    <Contact
      email={content.profile.email}
      githubUrl={content.profile.githubUrl}
      linkedinUrl={content.profile.linkedinUrl}
    />
  ),
};

export function HomePage() {
  const cvHref = `${import.meta.env.BASE_URL}${content.profile.cvPdfPath}`;
  const activeId = useActiveSection(sectionIds);

  return (
    <>
      <a
        className="absolute top-2 left-2 z-skip-link rounded-md border border-border-strong bg-surface px-3 py-2 text-text not-focus:sr-only"
        href={`#${MAIN_ID}`}
      >
        Skip to content
      </a>
      <SiteHeader sections={sections} activeId={activeId} />
      <main id={MAIN_ID} className={pageClass} tabIndex={-1}>
        <Hero profile={content.profile} cvHref={cvHref} />
        {sections.map((section) => (
          <Section key={section.id} id={section.id} heading={section.heading}>
            {sectionContent[section.id]}
          </Section>
        ))}
      </main>
    </>
  );
}
