import { useEffect, type RefObject } from 'react';
import { usePrefersReducedMotion } from './usePrefersReducedMotion';

// Only a mouse or pen gets the glow; a tapped card has no pointer to follow.
const FINE_POINTER = '(hover: hover) and (pointer: fine)';

/**
 * Writes the pointer position over the element as `--glow-x/-y` (px from its
 * top-left corner), at most once per frame. CSS draws the glow from them.
 * Nothing runs with reduced motion or without a fine pointer.
 */
export function useCardGlow(ref: RefObject<HTMLElement | null>): void {
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const element = ref.current;
    if (reducedMotion || !element) return;
    if (!window.matchMedia(FINE_POINTER).matches) return;

    let frame = 0;
    let clientX = 0;
    let clientY = 0;

    const update = () => {
      frame = 0;
      // Measured per frame, only while the pointer moves over the card.
      const rect = element.getBoundingClientRect();
      element.style.setProperty('--glow-x', `${clientX - rect.left}px`);
      element.style.setProperty('--glow-y', `${clientY - rect.top}px`);
    };

    const onPointerMove = (event: PointerEvent) => {
      clientX = event.clientX;
      clientY = event.clientY;
      if (!frame) frame = requestAnimationFrame(update);
    };

    element.addEventListener('pointermove', onPointerMove);
    return () => {
      element.removeEventListener('pointermove', onPointerMove);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [ref, reducedMotion]);
}
