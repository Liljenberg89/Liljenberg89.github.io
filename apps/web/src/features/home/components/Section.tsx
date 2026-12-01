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
      className="section"
      aria-labelledby={headingId}
      data-reveal={reveal}
    >
      <h2 id={headingId}>{heading}</h2>
      {children}
    </section>
  );
}
