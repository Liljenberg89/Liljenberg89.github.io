import { useEffect, useId, useRef } from 'react';
import { createHeroMotion, readDuration } from '../heroMotion';
import { usePrefersReducedMotion } from '../usePrefersReducedMotion';

/*
 * Signature element behind the hero text: a dot grid where a spotlight of
 * accent-coloured dots follows the pointer, and drifts on its own when there
 * is none (heroMotion.ts). JS only writes CSS custom properties (at most once
 * per frame); the easing is a CSS transition and the lit dots breathe with a
 * CSS animation. Decorative, so hidden from assistive technology.
 *
 * Paused (no listener, no frames, no animation) while scrolled out of view.
 * With prefers-reduced-motion the spotlight stays at its CSS default position.
 */

// Grid geometry in SVG user units (1 unit = 1 CSS px). Not design tokens:
// SVG pattern attributes cannot read CSS custom properties.
const GRID = 24;
const DOT_RADIUS = 1.25;

// Only a mouse or pen gets the follow-the-pointer mode; touch always drifts.
const FINE_POINTER = '(hover: hover) and (pointer: fine)';
// Fallbacks if the tokens (--hero-drift-delay/-period in tokens.css) are missing.
const DEFAULT_IDLE_MS = 3000;
const DEFAULT_PERIOD_MS = 40000;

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

    const motion = createHeroMotion(field, {
      finePointer: window.matchMedia(FINE_POINTER).matches,
      idleMs: readDuration(field, '--hero-drift-delay', DEFAULT_IDLE_MS),
      periodMs: readDuration(field, '--hero-drift-period', DEFAULT_PERIOD_MS),
    });

    if (!('IntersectionObserver' in window)) {
      motion.start();
      return motion.stop;
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) motion.start();
      else motion.stop();
    });
    observer.observe(field);
    return () => {
      observer.disconnect();
      motion.stop();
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
