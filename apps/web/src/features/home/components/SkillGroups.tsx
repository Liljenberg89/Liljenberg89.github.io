import type { SkillGroup } from '../../../content/schema';

interface SkillGroupsProps {
  groups: readonly SkillGroup[];
}

export function SkillGroups({ groups }: SkillGroupsProps) {
  return (
    <div className="skill-groups">
      {groups.map((group) => {
        const headingId = `skills-${group.name.toLowerCase().replace(/\W+/g, '-')}`;
        return (
          <div key={group.name} className="skill-group">
            <h3 id={headingId}>{group.name}</h3>
            <ul className="skill-list" aria-labelledby={headingId}>
              {group.skills.map((skill) => (
                <li key={skill}>{skill}</li>
              ))}
            </ul>
          </div>
        );
      })}
    </div>
  );
}
