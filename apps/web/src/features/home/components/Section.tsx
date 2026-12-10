import type { ReactNode } from 'react';
import { useRevealOnScroll } from '../useRevealOnScroll';

interface SectionProps {
  id: string;
  heading: string;
  children?: ReactNode;
}

export function Section({ id, heading, children }: SectionProps) {
  const headingId = `${id}-heading`;
  const [ref, reveal] = useRevealOnScroll<HTMLElement>();
  return (
    <section
      ref={ref}
      id={id}
      className="grid gap-5 pt-section"
      aria-labelledby={headingId}
      data-reveal={reveal}
    >
      <h2 id={headingId} className="border-t border-border pt-5">
        {heading}
      </h2>
      {children}
    </section>
  );
}
