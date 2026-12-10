import type { ProjectWithStats } from '../../../content/repo-stats';
import { ProjectCard } from './ProjectCard';

interface ProjectListProps {
  projects: readonly ProjectWithStats[];
  assetBase: string;
}

export function ProjectList({ projects, assetBase }: ProjectListProps) {
  // Stable sort: the featured project first, the rest in content order.
  const sorted = [...projects].sort(
    (a, b) => Number(b.featured ?? false) - Number(a.featured ?? false),
  );

  return (
    <ul className="grid grid-cols-projects gap-4">
      {sorted.map((project) => (
        <li
          key={project.title}
          className={project.featured ? 'col-span-full' : undefined}
        >
          <ProjectCard project={project} assetBase={assetBase} />
        </li>
      ))}
    </ul>
  );
}
