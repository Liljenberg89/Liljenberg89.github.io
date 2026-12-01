import type { ReactNode } from 'react';

interface SectionProps {
  id: string;
  heading: string;
  children?: ReactNode;
}

export function Section({ id, heading, children }: SectionProps) {
  const headingId = `${id}-heading`;
  return (
    <section id={id} className="section" aria-labelledby={headingId}>
      <h2 id={headingId}>{heading}</h2>
      {children}
    </section>
  );
}
