import type { CSSProperties } from 'react';
import type { ProjectWithStats } from '../../../content/repo-stats';

interface ProjectCardProps {
  project: ProjectWithStats;
  /** Prefix for files in `public/`, i.e. `import.meta.env.BASE_URL`. */
  assetBase: string;
}

/** Languages with a colour token in `tokens.css` (`--ds-color-lang-<slug>`). */
const LANGUAGE_SLUGS: Record<string, string> = {
  TypeScript: 'typescript',
  JavaScript: 'javascript',
  HTML: 'html',
  CSS: 'css',
};

function languageColor(language: string | null | undefined): string {
  const slug = language ? LANGUAGE_SLUGS[language] : undefined;
  return `var(--ds-color-lang-${slug ?? 'neutral'})`;
}

export function ProjectCard({ project, assetBase }: ProjectCardProps) {
  const { stats, screenshot } = project;
  // Screenshot or generated art on top; on a wide screen it fills the featured card's left half.
  const media = `aspect-16/9 w-full ${project.featured ? 'lg:h-full' : ''}`;
  const artStyle = {
    '--project-color': languageColor(stats?.language),
  } as CSSProperties;

  return (
    <article
      className={`project-card relative flex h-full flex-col overflow-hidden rounded-lg bg-surface shadow-md ${
        project.featured ? 'lg:grid lg:grid-cols-2' : ''
      }`}
    >
      {screenshot ? (
        <img
          className={`${media} object-cover object-left-top`}
          src={`${assetBase}${screenshot.src}`}
          alt={screenshot.alt}
          loading="lazy"
        />
      ) : (
        <div
          className={`${media} project-art grid place-items-center p-3`}
          style={artStyle}
          aria-hidden="true"
        >
          <span className="font-display text-xl font-medium tracking-heading">
            {project.title}
          </span>
        </div>
      )}
      <div
        className={`grid flex-1 content-start gap-3 p-4 ${
          project.featured ? 'lg:content-center lg:px-5 lg:py-6' : ''
        }`}
      >
        <h3 className={project.featured ? 'lg:text-2xl' : undefined}>
          {project.title}
        </h3>
        {project.featured && (
          // After the h3 in the DOM (read after the title), shown above it.
          // The accent dot is the site's mark for "here and now".
          <p className="-order-1 flex items-center gap-2 text-sm font-medium text-text-muted">
            <span
              className="size-dot shrink-0 rounded-full bg-accent"
              aria-hidden="true"
            />
            Featured
          </p>
        )}
        <p className="max-w-measure">{project.description}</p>
        <ul className="flex flex-wrap gap-2" aria-label="Technologies">
          {project.tech.map((tech) => (
            <li
              key={tech}
              className="rounded-sm border border-border px-2 py-1 text-sm"
            >
              {tech}
            </li>
          ))}
        </ul>
        {stats && (stats.stars > 0 || stats.language) && (
          <p
            className="flex flex-wrap gap-3 text-sm text-text-muted tabular-nums"
            data-testid="project-stats"
          >
            {stats.stars > 0 && (
              <span>
                {stats.stars} {stats.stars === 1 ? 'star' : 'stars'}
              </span>
            )}
            {stats.language && <span>Main language: {stats.language}</span>}
          </p>
        )}
        {(stats || project.demoUrl) && (
          <p className="flex flex-wrap gap-3 font-medium">
            {stats && (
              <a href={stats.url}>
                Code
                <span className="sr-only"> for {project.title}</span>
              </a>
            )}
            {project.demoUrl && (
              <a href={project.demoUrl}>
                Live demo
                <span className="sr-only"> of {project.title}</span>
              </a>
            )}
          </p>
        )}
      </div>
    </article>
  );
}
