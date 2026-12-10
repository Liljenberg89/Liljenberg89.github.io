import type { TimelineEntry } from '../../../content/schema';

interface TimelineProps {
  entries: readonly TimelineEntry[];
}

const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

const KIND_LABELS: Record<TimelineEntry['kind'], string> = {
  work: 'Work',
  education: 'Education',
};

/** Formats `YYYY-MM` as e.g. "Sep 2026". The schema guarantees the format. */
function formatYearMonth(value: string): string {
  const [year, month] = value.split('-');
  return `${MONTHS[Number(month) - 1]} ${year}`;
}

/** Newest first: by start, then by end with ongoing entries first. */
function compareNewestFirst(a: TimelineEntry, b: TimelineEntry): number {
  if (a.start !== b.start) return b.start.localeCompare(a.start);
  return (b.end ?? '9999-12').localeCompare(a.end ?? '9999-12');
}

export function Timeline({ entries }: TimelineProps) {
  const sorted = [...entries].sort(compareNewestFirst);

  return (
    <ol className="ml-1 grid gap-6 border-l-2 border-border-strong pl-5">
      {sorted.map((entry) => (
        <li
          key={`${entry.kind}-${entry.title}-${entry.start}`}
          className="timeline-item relative grid gap-1"
          // Ongoing entry: the filled accent dot (global.css).
          data-current={entry.end ? undefined : ''}
        >
          <h3>{entry.title}</h3>
          <p className="max-w-measure text-sm text-text-muted">
            {entry.organization} · {KIND_LABELS[entry.kind]}
          </p>
          <p className="max-w-measure text-sm text-text-muted tabular-nums">
            <time dateTime={entry.start}>{formatYearMonth(entry.start)}</time> –{' '}
            {entry.end ? (
              <time dateTime={entry.end}>{formatYearMonth(entry.end)}</time>
            ) : (
              'Present'
            )}
          </p>
          {entry.description && (
            <p className="mt-2 max-w-measure">{entry.description}</p>
          )}
        </li>
      ))}
    </ol>
  );
}
