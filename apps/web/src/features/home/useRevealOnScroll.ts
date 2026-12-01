import { useEffect, useRef, useState, type RefObject } from 'react';
import { usePrefersReducedMotion } from './usePrefersReducedMotion';

export type RevealState = 'pending' | 'visible';

function canObserve() {
  return typeof window.IntersectionObserver === 'function';
}

/*
 * Marks an element as visible the first time it crosses the viewport, so CSS
 * can animate it in. Without IntersectionObserver, or with reduced motion, it
 * is visible at once, so content never stays hidden.
 */
export function useRevealOnScroll<T extends Element>(): [
  RefObject<T | null>,
  RevealState,
] {
  const ref = useRef<T>(null);
  const reducedMotion = usePrefersReducedMotion();
  const [seen, setSeen] = useState(false);
  const animate = !reducedMotion && canObserve();

  useEffect(() => {
    const element = ref.current;
    if (!animate || seen || !element) return;

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return;
      setSeen(true);
      observer.disconnect();
    });
    observer.observe(element);
    return () => {
      observer.disconnect();
    };
  }, [animate, seen]);

  return [ref, !animate || seen ? 'visible' : 'pending'];
}
