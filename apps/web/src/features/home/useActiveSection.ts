import { useEffect, useState } from 'react';

/*
 * A thin band a quarter of the way down the viewport. The section crossing it
 * is the one being read. Above the first section (the hero) nothing crosses it.
 */
const READING_BAND = '-25% 0px -70% 0px';

/*
 * Returns the id of the section being read, or null at the top of the page.
 * A short last section may never reach the band, so it wins once it is fully
 * in view (the page can scroll no further). Works the same with reduced motion.
 */
export function useActiveSection(ids: readonly string[]): string | null {
  const [inBand, setInBand] = useState<ReadonlySet<string>>(new Set());
  const [lastInFull, setLastInFull] = useState(false);

  useEffect(() => {
    if (typeof window.IntersectionObserver !== 'function') return;
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((element) => element !== null);

    const band = new IntersectionObserver(
      (entries) => {
        setInBand((previous) => {
          const next = new Set(previous);
          for (const { target, isIntersecting } of entries) {
            if (isIntersecting) next.add(target.id);
            else next.delete(target.id);
          }
          return next;
        });
      },
      { rootMargin: READING_BAND },
    );
    elements.forEach((element) => band.observe(element));

    const lastElement = elements.at(-1);
    const full = new IntersectionObserver(
      (entries) => {
        const entry = entries.at(-1);
        if (entry) setLastInFull(entry.intersectionRatio >= 1);
      },
      { threshold: 1 },
    );
    if (lastElement) full.observe(lastElement);

    return () => {
      band.disconnect();
      full.disconnect();
    };
  }, [ids]);

  const pinned = usePinnedSection(ids);
  if (pinned) return pinned;
  if (lastInFull) return ids.at(-1) ?? null;
  return ids.find((id) => inBand.has(id)) ?? null;
}

/** Input that means the visitor scrolls on their own, not via an anchor jump. */
const OWN_SCROLL_EVENTS = ['wheel', 'touchstart', 'keydown', 'pointerdown'];

/*
 * A clicked menu link stays marked until the visitor scrolls on their own.
 * Otherwise a short section near the bottom (Skills) would lose to the last
 * one being fully in view. pointerdown fires before click, so a new click
 * clears the old choice and then sets its own.
 */
function usePinnedSection(ids: readonly string[]): string | null {
  const [pinned, setPinned] = useState<string | null>(null);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const link =
        event.target instanceof Element ? event.target.closest('a') : null;
      const id = link?.hash.slice(1);
      if (id && ids.includes(id)) setPinned(id);
    };
    const release = () => setPinned(null);

    document.addEventListener('click', onClick);
    for (const type of OWN_SCROLL_EVENTS) {
      window.addEventListener(type, release, { passive: true });
    }
    return () => {
      document.removeEventListener('click', onClick);
      for (const type of OWN_SCROLL_EVENTS) {
        window.removeEventListener(type, release);
      }
    };
  }, [ids]);

  return pinned;
}
