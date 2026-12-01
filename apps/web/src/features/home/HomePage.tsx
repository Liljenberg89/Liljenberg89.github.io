import type { ReactNode } from 'react';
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
      <a className="skip-link" href={`#${MAIN_ID}`}>
        Skip to content
      </a>
      <SiteHeader sections={sections} activeId={activeId} />
      <main id={MAIN_ID} className="page" tabIndex={-1}>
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
