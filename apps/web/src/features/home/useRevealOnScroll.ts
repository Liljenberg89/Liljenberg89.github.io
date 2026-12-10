import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type RefObject,
} from 'react';
import { usePrefersReducedMotion } from './usePrefersReducedMotion';

export type RevealState = 'pending' | 'visible';

function canObserve() {
  return typeof window.IntersectionObserver === 'function';
}

/*
 * Marks an element as visible the first time it crosses the viewport, so CSS
 * can animate it in. Without IntersectionObserver, or with reduced motion, it
 * is visible at once, so content never stays hidden.
 *
 * An element already on screen when the page loads is visible before the
 * first paint: fading it in would only delay the largest contentful paint.
 */
export function useRevealOnScroll<T extends Element>(): [
  RefObject<T | null>,
  RevealState,
] {
  const ref = useRef<T>(null);
  const reducedMotion = usePrefersReducedMotion();
  const [seen, setSeen] = useState(false);
  const animate = !reducedMotion && canObserve();

  // Before paint, so an element in view never renders hidden for a frame.
  useLayoutEffect(() => {
    const element = ref.current;
    if (!animate || !element) return;
    if (element.getBoundingClientRect().top < window.innerHeight) {
      setSeen(true);
    }
  }, [animate]);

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
