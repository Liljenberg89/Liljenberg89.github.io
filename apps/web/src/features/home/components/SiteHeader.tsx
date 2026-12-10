import { ThemeToggle } from '../../theme/ThemeToggle';
import type { SectionInfo } from '../sections';

interface SiteHeaderProps {
  sections: readonly SectionInfo[];
  /** The section being read, marked with `aria-current`. */
  activeId?: string | null;
}

export function SiteHeader({ sections, activeId = null }: SiteHeaderProps) {
  return (
    <header className="sticky top-0 z-header flex min-h-header items-center border-b border-border bg-bg supports-[backdrop-filter]:bg-header-bg supports-[backdrop-filter]:backdrop-blur-header supports-[backdrop-filter]:backdrop-saturate-180">
      <div className="mx-auto flex w-full max-w-content items-center gap-3 px-3 md:px-5">
        <nav aria-label="Main" className="flex-1">
          <ul className="flex flex-wrap gap-x-4 text-sm font-medium">
            {sections.map((section) => (
              <li key={section.id}>
                <a
                  className="nav-link relative inline-flex min-h-tap items-center text-text-muted no-underline hover:text-text aria-[current=true]:text-text motion-safe:transition-colors"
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
