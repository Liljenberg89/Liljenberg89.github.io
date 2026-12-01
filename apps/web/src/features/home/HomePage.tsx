import { content } from '../../content/content';
import { Hero } from './components/Hero';
import { Section } from './components/Section';
import { SiteHeader } from './components/SiteHeader';
import { sections } from './sections';

const MAIN_ID = 'main';

export function HomePage() {
  const cvHref = `${import.meta.env.BASE_URL}${content.profile.cvPdfPath}`;

  return (
    <>
      <a className="skip-link" href={`#${MAIN_ID}`}>
        Skip to content
      </a>
      <SiteHeader sections={sections} />
      <main id={MAIN_ID} className="page" tabIndex={-1}>
        <Hero profile={content.profile} cvHref={cvHref} />
        {sections.map((section) => (
          <Section key={section.id} id={section.id} heading={section.heading} />
        ))}
      </main>
    </>
  );
}
