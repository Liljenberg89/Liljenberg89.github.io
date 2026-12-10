import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Section } from './Section';

function prefersReducedMotion(matches: boolean) {
  vi.stubGlobal(
    'matchMedia',
    (query: string) =>
      ({
        matches: query === '(prefers-reduced-motion: reduce)' && matches,
        media: query,
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
      }) as unknown as MediaQueryList,
  );
}

/** Captures the IntersectionObserver callback so a test can scroll the section into view. */
function stubIntersectionObserver() {
  const observer = {
    callback: (() => undefined) as IntersectionObserverCallback,
    disconnected: false,
    setVisible(isIntersecting: boolean) {
      this.callback(
        [{ isIntersecting } as IntersectionObserverEntry],
        {} as IntersectionObserver,
      );
    },
  };
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(callback: IntersectionObserverCallback) {
        observer.callback = callback;
      }
      observe() {}
      unobserve() {}
      disconnect() {
        observer.disconnected = true;
      }
    },
  );
  return observer;
}

/** Where the section's top edge is when it mounts. jsdom puts everything at 0. */
function placeSection(where: 'below-fold' | 'in-view') {
  const top = where === 'in-view' ? 100 : window.innerHeight + 100;
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
    top,
    bottom: top + 400,
  } as DOMRect);
}

function renderSection() {
  render(
    <Section id="about" heading="About">
      <p>Text</p>
    </Section>,
  );
  return screen.getByRole('region', { name: 'About' });
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('sektion som animeras in', () => {
  it('väntar med att visas tills den korsar viewporten', () => {
    prefersReducedMotion(false);
    placeSection('below-fold');
    const observer = stubIntersectionObserver();
    const section = renderSection();
    expect(section).toHaveAttribute('data-reveal', 'pending');

    observer.setVisible(false);
    expect(section).toHaveAttribute('data-reveal', 'pending');
  });

  it('markeras som synlig när den korsar viewporten och slutar sedan observera', async () => {
    prefersReducedMotion(false);
    placeSection('below-fold');
    const observer = stubIntersectionObserver();
    const section = renderSection();

    observer.setVisible(true);

    expect(
      await screen.findByRole('region', { name: 'About' }),
    ).toHaveAttribute('data-reveal', 'visible');
    expect(section).toHaveAttribute('data-reveal', 'visible');
    expect(observer.disconnected).toBe(true);
  });

  it('är synlig direkt när den redan syns vid laddning, så att den inte fördröjer LCP', () => {
    prefersReducedMotion(false);
    placeSection('in-view');
    stubIntersectionObserver();
    const section = renderSection();
    expect(section).toHaveAttribute('data-reveal', 'visible');
  });

  it('är synlig direkt vid reducerad rörelse', () => {
    prefersReducedMotion(true);
    stubIntersectionObserver();
    const section = renderSection();
    expect(section).toHaveAttribute('data-reveal', 'visible');
  });

  it('är synlig direkt när IntersectionObserver saknas', () => {
    prefersReducedMotion(false);
    vi.stubGlobal('IntersectionObserver', undefined);
    const section = renderSection();
    expect(section).toHaveAttribute('data-reveal', 'visible');
  });
});
