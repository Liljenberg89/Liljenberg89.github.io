import { screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import axe from 'axe-core';
import { afterEach, describe, expect, it } from 'vitest';
import { content } from './content/content';
import { renderRoute } from './test/render';

// jsdom cannot compute colours, so contrast is covered by styles/tokens.test.ts.
const AXE_OPTIONS: axe.RunOptions = {
  rules: { 'color-contrast': { enabled: false } },
};

async function violations(): Promise<string[]> {
  const results = await axe.run(document.body, AXE_OPTIONS);
  // Guards against a vacuous pass (e.g. axe checking an empty page).
  expect(results.passes.length).toBeGreaterThan(5);
  return results.violations.map(
    (violation) =>
      `${violation.id}: ${violation.help} (${violation.nodes
        .map((node) => node.target.join(' '))
        .join(', ')})`,
  );
}

describe('tillgänglighet (axe)', () => {
  afterEach(() => {
    delete document.documentElement.dataset.theme;
  });

  it.each(['dark', 'light'])(
    'startsidan har inga axe-fel i %s tema',
    async (theme) => {
      document.documentElement.dataset.theme = theme;
      renderRoute('/');
      await screen.findByRole('heading', {
        level: 1,
        name: content.profile.name,
      });

      expect(await violations()).toEqual([]);
    },
  );

  it.each(['dark', 'light'])(
    '404-sidan har inga axe-fel i %s tema',
    async (theme) => {
      document.documentElement.dataset.theme = theme;
      renderRoute('/finns-inte');
      await screen.findByRole('heading', { name: 'Page not found' });

      expect(await violations()).toEqual([]);
    },
  );
});

describe('tangentbord', () => {
  it('första Tab når länken som hoppar till innehållet', async () => {
    const user = userEvent.setup();
    renderRoute('/');
    await screen.findByRole('heading', {
      level: 1,
      name: content.profile.name,
    });

    await user.tab();

    expect(
      screen.getByRole('link', { name: /skip to (main )?content/i }),
    ).toHaveFocus();
  });

  it('rubrikerna kommer i ordning utan hopp', async () => {
    renderRoute('/');
    await screen.findByRole('heading', {
      level: 1,
      name: content.profile.name,
    });

    const levels = screen
      .getAllByRole('heading')
      .map((heading) => Number(heading.tagName.slice(1)));

    expect(levels[0]).toBe(1);
    levels.slice(1).forEach((level, index) => {
      expect(level - (levels[index] ?? 1)).toBeLessThanOrEqual(1);
    });
  });
});
