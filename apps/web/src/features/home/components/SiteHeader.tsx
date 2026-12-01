import { ThemeToggle } from '../../theme/ThemeToggle';
import type { SectionInfo } from '../sections';

interface SiteHeaderProps {
  sections: readonly SectionInfo[];
  /** The section being read, marked with `aria-current`. */
  activeId?: string | null;
}

export function SiteHeader({ sections, activeId = null }: SiteHeaderProps) {
  return (
    <header className="site-header">
      <div className="site-header-inner">
        <nav aria-label="Main">
          <ul className="site-nav">
            {sections.map((section) => (
              <li key={section.id}>
                <a
                  href={`#${section.id}`}
                  aria-current={section.id === activeId ? 'true' : undefined}
                >
                  {section.navLabel}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <ThemeToggle />
      </div>
    </header>
  );
}
