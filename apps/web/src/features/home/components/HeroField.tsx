import { useEffect, useId, useRef } from 'react';
import { usePrefersReducedMotion } from '../usePrefersReducedMotion';

/*
 * Signature element behind the hero text: a dot grid where a spotlight of
 * accent-coloured dots follows the pointer. JS only writes the pointer
 * position as CSS custom properties (at most once per frame); the easing is a
 * CSS transition. Decorative, so hidden from assistive technology.
 *
 * Paused (no listener, no frames) while scrolled out of view. With
 * prefers-reduced-motion the spotlight stays at its CSS default position.
 */

// Grid geometry in SVG user units (1 unit = 1 CSS px). Not design tokens:
// SVG pattern attributes cannot read CSS custom properties.
const GRID = 24;
const DOT_RADIUS = 1.25;

interface DotPatternProps {
  id: string;
  className: string;
}

function DotPattern({ id, className }: DotPatternProps) {
  return (
    <svg className={className} width="100%" height="100%" focusable="false">
      <defs>
        <pattern
          id={id}
          width={GRID}
          height={GRID}
          patternUnits="userSpaceOnUse"
        >
          <circle cx={GRID / 2} cy={GRID / 2} r={DOT_RADIUS} />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}

export function HeroField() {
  const ref = useRef<HTMLDivElement>(null);
  const reducedMotion = usePrefersReducedMotion();
  // useId may contain characters that need escaping inside url(#...).
  const id = `hero${useId().replace(/[^\w-]/g, '')}`;

  useEffect(() => {
    const field = ref.current;
    if (reducedMotion || !field) return;

    let frame = 0;
    let pointer = { x: 0, y: 0 };

    const paint = () => {
      frame = 0;
      const rect = field.getBoundingClientRect();
      field.style.setProperty('--pointer-x', `${pointer.x - rect.left}px`);
      field.style.setProperty('--pointer-y', `${pointer.y - rect.top}px`);
    };
    const onMove = (event: PointerEvent) => {
      pointer = { x: event.clientX, y: event.clientY };
      if (!frame) frame = requestAnimationFrame(paint);
    };
    const start = () => {
      window.addEventListener('pointermove', onMove, { passive: true });
    };
    const stop = () => {
      window.removeEventListener('pointermove', onMove);
      cancelAnimationFrame(frame);
      frame = 0;
    };

    if (!('IntersectionObserver' in window)) {
      start();
      return stop;
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) start();
      else stop();
    });
    observer.observe(field);
    return () => {
      observer.disconnect();
      stop();
    };
  }, [reducedMotion]);

  return (
    <div
      ref={ref}
      className="hero-field"
      aria-hidden="true"
      data-motion={reducedMotion ? 'static' : 'interactive'}
    >
      <DotPattern id={`${id}-dots`} className="hero-field-dots" />
      <DotPattern id={`${id}-lit`} className="hero-field-lit" />
    </div>
  );
}
