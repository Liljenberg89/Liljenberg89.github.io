import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { SkillGroup } from '../../../content/schema';
import { SkillGroups } from './SkillGroups';

const groups: SkillGroup[] = [
  { name: 'Frontend', skills: ['React', 'CSS'] },
  { name: 'Backend', skills: ['Node.js'] },
  { name: 'Languages', skills: ['Swedish', 'English'] },
];

describe('SkillGroups', () => {
  it('visar alla grupper med sina kompetenser', () => {
    render(<SkillGroups groups={groups} />);
    for (const group of groups) {
      expect(
        screen.getByRole('heading', { name: group.name }),
      ).toBeInTheDocument();
      const list = screen.getByRole('list', { name: group.name });
      expect(
        within(list)
          .getAllByRole('listitem')
          .map((item) => item.textContent),
      ).toEqual(group.skills);
    }
  });
});
