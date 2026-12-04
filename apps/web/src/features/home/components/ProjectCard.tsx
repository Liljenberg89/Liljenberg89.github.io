import { useRef, type CSSProperties } from 'react';
import type { ProjectWithStats } from '../../../content/repo-stats';
import { useCardGlow } from '../useCardGlow';

interface ProjectCardProps {
  project: ProjectWithStats;
  /** Prefix for files in `public/`, i.e. `import.meta.env.BASE_URL`. */
  assetBase: string;
}

/** Languages with a colour token in `tokens.css` (`--color-lang-<slug>`). */
const LANGUAGE_SLUGS: Record<string, string> = {
  TypeScript: 'typescript',
  JavaScript: 'javascript',
  HTML: 'html',
  CSS: 'css',
};

function languageColor(language: string | null | undefined): string {
  const slug = language ? LANGUAGE_SLUGS[language] : undefined;
  return `var(--color-lang-${slug ?? 'neutral'})`;
}

export function ProjectCard({ project, assetBase }: ProjectCardProps) {
  const { stats, screenshot } = project;
  const ref = useRef<HTMLElement>(null);
  useCardGlow(ref);
  const artStyle = {
    '--project-color': languageColor(stats?.language),
  } as CSSProperties;

  return (
    <article
      ref={ref}
      className={
        project.featured ? 'project-card project-card-featured' : 'project-card'
      }
    >
      {screenshot ? (
        <img
          className="project-media"
          src={`${assetBase}${screenshot.src}`}
          alt={screenshot.alt}
          loading="lazy"
        />
      ) : (
        <div
          className="project-media project-art"
          style={artStyle}
          aria-hidden="true"
        >
          <span>{project.title}</span>
        </div>
      )}
      <div className="project-body">
        <h3>{project.title}</h3>
        {project.featured && <p className="project-badge">Featured</p>}
        <p>{project.description}</p>
        <ul className="project-tech" aria-label="Technologies">
          {project.tech.map((tech) => (
            <li key={tech}>{tech}</li>
          ))}
        </ul>
        {stats && (stats.stars > 0 || stats.language) && (
          <p className="project-stats">
            {stats.stars > 0 && (
              <span>
                {stats.stars} {stats.stars === 1 ? 'star' : 'stars'}
              </span>
            )}
            {stats.language && (
              <span className="project-language">
                Main language: {stats.language}
              </span>
            )}
          </p>
        )}
        {(stats || project.demoUrl) && (
          <p className="project-links">
            {stats && (
              <a href={stats.url}>
                Code
                <span className="visually-hidden"> for {project.title}</span>
              </a>
            )}
            {project.demoUrl && (
              <a href={project.demoUrl}>
                Live demo
                <span className="visually-hidden"> of {project.title}</span>
              </a>
            )}
          </p>
        )}
      </div>
    </article>
  );
}
