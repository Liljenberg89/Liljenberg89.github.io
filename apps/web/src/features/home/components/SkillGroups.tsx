import type { SkillGroup } from '../../../content/schema';

interface SkillGroupsProps {
  groups: readonly SkillGroup[];
}

export function SkillGroups({ groups }: SkillGroupsProps) {
  return (
    <div className="grid grid-cols-skills gap-5">
      {groups.map((group) => {
        const headingId = `skills-${group.name.toLowerCase().replace(/\W+/g, '-')}`;
        return (
          <div key={group.name} className="grid content-start gap-3">
            <h3
              id={headingId}
              className="font-sans text-sm font-medium tracking-normal text-text-muted"
            >
              {group.name}
            </h3>
            <ul className="flex flex-wrap gap-2" aria-labelledby={headingId}>
              {group.skills.map((skill) => (
                <li
                  key={skill}
                  className="rounded-sm border border-border px-2 py-1 text-sm"
                >
                  {skill}
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </div>
  );
}
