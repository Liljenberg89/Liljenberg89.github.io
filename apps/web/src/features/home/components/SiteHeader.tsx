import type { SectionInfo } from '../sections';

interface SiteHeaderProps {
  sections: readonly SectionInfo[];
}

export function SiteHeader({ sections }: SiteHeaderProps) {
  return (
    <header className="site-header">
      <nav aria-label="Main">
        <ul className="site-nav">
          {sections.map((section) => (
            <li key={section.id}>
              <a href={`#${section.id}`}>{section.navLabel}</a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
