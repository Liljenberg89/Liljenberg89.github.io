import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { HomePage } from './HomePage';

interface FakeObserver {
  callback: IntersectionObserverCallback;
  targets: Set<Element>;
}

/** Records every IntersectionObserver so a test can move a section in or out of view. */
function stubIntersectionObserver() {
  const observers: FakeObserver[] = [];
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      private readonly fake: FakeObserver;
      constructor(callback: IntersectionObserverCallback) {
        this.fake = { callback, targets: new Set() };
        observers.push(this.fake);
      }
      observe(target: Element) {
        this.fake.targets.add(target);
      }
      unobserve(target: Element) {
        this.fake.targets.delete(target);
      }
      disconnect() {
        this.fake.targets.clear();
      }
    },
  );

  return function intersect(
    id: string,
    isIntersecting: boolean,
    intersectionRatio = isIntersecting ? 0.5 : 0,
  ) {
    const target = document.getElementById(id);
    if (!target) throw new Error(`Ingen sektion med id ${id}`);
    const entry = {
      target,
      isIntersecting,
      intersectionRatio,
    } as unknown as IntersectionObserverEntry;
    act(() => {
      for (const observer of observers.filter((o) => o.targets.has(target))) {
        observer.callback([entry], {} as IntersectionObserver);
      }
    });
  };
}

function stubReducedMotion() {
  vi.stubGlobal(
    'matchMedia',
    (query: string) =>
      ({
        matches: query === '(prefers-reduced-motion: reduce)',
        media: query,
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
      }) as unknown as MediaQueryList,
  );
}

function currentLinks() {
  const nav = screen.getByRole('navigation', { name: 'Main' });
  return within(nav)
    .getAllByRole('link')
    .filter((link) => link.getAttribute('aria-current') === 'true')
    .map((link) => link.textContent);
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('aktiv sektion i menyn', () => {
  it('har ingen aktiv länk högst upp på sidan', () => {
    stubIntersectionObserver();
    render(<HomePage />);
    expect(currentLinks()).toEqual([]);
  });

  it('markerar länken till sektionen som korsar viewporten', () => {
    const intersect = stubIntersectionObserver();
    render(<HomePage />);

    intersect('projects', true);

    expect(currentLinks()).toEqual(['Projects']);
  });

  it('har bara en aktiv länk åt gången', () => {
    const intersect = stubIntersectionObserver();
    render(<HomePage />);

    intersect('about', true);
    intersect('about', false);
    intersect('experience', true);

    expect(currentLinks()).toEqual(['Experience']);
  });

  it('har ingen aktiv länk när man scrollar tillbaka till hero', () => {
    const intersect = stubIntersectionObserver();
    render(<HomePage />);

    intersect('about', true);
    intersect('about', false);

    expect(currentLinks()).toEqual([]);
  });

  it('markerar sista sektionen när den syns helt längst ner på sidan', () => {
    const intersect = stubIntersectionObserver();
    render(<HomePage />);

    intersect('skills', true);
    intersect('contact', true, 1);

    expect(currentLinks()).toEqual(['Contact']);
  });

  it('behåller den klickade länken även när sista sektionen syns helt', async () => {
    const intersect = stubIntersectionObserver();
    render(<HomePage />);
    const nav = screen.getByRole('navigation', { name: 'Main' });

    await userEvent.click(within(nav).getByRole('link', { name: 'Skills' }));
    intersect('skills', true);
    intersect('contact', true, 1);

    expect(currentLinks()).toEqual(['Skills']);
  });

  it('släpper den klickade länken när besökaren själv scrollar', async () => {
    const intersect = stubIntersectionObserver();
    render(<HomePage />);
    const nav = screen.getByRole('navigation', { name: 'Main' });

    await userEvent.click(within(nav).getByRole('link', { name: 'Skills' }));
    intersect('skills', true);
    intersect('contact', true, 1);
    act(() => {
      window.dispatchEvent(new WheelEvent('wheel', { deltaY: 100 }));
    });

    expect(currentLinks()).toEqual(['Contact']);
  });

  it('markerar sektionen även vid reducerad rörelse', () => {
    stubReducedMotion();
    const intersect = stubIntersectionObserver();
    render(<HomePage />);

    intersect('skills', true);

    expect(currentLinks()).toEqual(['Skills']);
  });
});
