import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { TimelineEntry } from '../../../content/schema';
import { Timeline } from './Timeline';

const entries: TimelineEntry[] = [
  {
    kind: 'education',
    title: 'Old School',
    organization: 'School A',
    start: '2017-08',
    end: '2020-06',
  },
  {
    kind: 'work',
    title: 'Current Job',
    organization: 'Company B',
    start: '2026-09',
    description: 'Doing current things.',
  },
  {
    kind: 'work',
    title: 'Middle Job',
    organization: 'Company C',
    start: '2025-11',
    end: '2026-05',
  },
];

function renderedItems() {
  return within(screen.getByRole('list')).getAllByRole('listitem');
}

describe('Timeline', () => {
  it('sorterar posterna med nyaste först', () => {
    render(<Timeline entries={entries} />);
    const headings = renderedItems().map(
      (item) => within(item).getByRole('heading').textContent,
    );
    expect(headings).toEqual(['Current Job', 'Middle Job', 'Old School']);
  });

  it('visar "Present" när slutdatum saknas', () => {
    render(<Timeline entries={entries} />);
    const [current, middle] = renderedItems();
    expect(current).toHaveTextContent('Sep 2026 – Present');
    expect(middle).toHaveTextContent('Nov 2025 – May 2026');
    expect(middle).not.toHaveTextContent('Present');
  });

  it('markerar bara den pågående posten som aktuell', () => {
    render(<Timeline entries={entries} />);
    const current = renderedItems().map((item) =>
      item.hasAttribute('data-current'),
    );
    expect(current).toEqual([true, false, false]);
  });

  it('märker upp datumen med <time dateTime>', () => {
    const { container } = render(<Timeline entries={entries} />);
    const times = [...container.querySelectorAll('time')].map((time) => [
      time.getAttribute('datetime'),
      time.textContent,
    ]);
    expect(times).toEqual([
      ['2026-09', 'Sep 2026'],
      ['2025-11', 'Nov 2025'],
      ['2026-05', 'May 2026'],
      ['2017-08', 'Aug 2017'],
      ['2020-06', 'Jun 2020'],
    ]);
  });

  it('visar organisation och typ av post', () => {
    render(<Timeline entries={entries} />);
    const [current, , school] = renderedItems();
    expect(current).toHaveTextContent('Company B');
    expect(current).toHaveTextContent('Work');
    expect(school).toHaveTextContent('Education');
  });

  it('visar beskrivning bara för poster som har en', () => {
    render(<Timeline entries={entries} />);
    const paragraphCounts = renderedItems().map(
      (item) => item.querySelectorAll('p').length,
    );
    expect(screen.getByText('Doing current things.')).toBeInTheDocument();
    // Utan beskrivning finns bara organisation/typ och datum.
    expect(paragraphCounts).toEqual([3, 2, 2]);
  });

  it('ändrar inte ordningen i den lista den får', () => {
    const input = [...entries];
    render(<Timeline entries={input} />);
    expect(input).toEqual(entries);
  });
});
