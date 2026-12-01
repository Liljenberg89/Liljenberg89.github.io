import { fireEvent, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { HeroField } from './HeroField';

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

/** Captures the IntersectionObserver callback so a test can scroll the field in and out of view. */
function stubIntersectionObserver() {
  const observer = {
    callback: (() => undefined) as IntersectionObserverCallback,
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
      disconnect() {}
    },
  );
  return observer;
}

function renderField() {
  const { container } = render(<HeroField />);
  const field = container.firstElementChild;
  if (!(field instanceof HTMLElement)) throw new Error('No field rendered');
  return field;
}

function pointerX(field: HTMLElement) {
  return field.style.getPropertyValue('--pointer-x');
}

beforeEach(() => {
  // Run animation frames at once so pointer updates are synchronous.
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    callback(0);
    return 1;
  });
  vi.stubGlobal('cancelAnimationFrame', () => undefined);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('signaturelementet i hero', () => {
  it('är dolt för hjälpmedel', () => {
    prefersReducedMotion(false);
    const field = renderField();
    expect(field).toHaveAttribute('aria-hidden', 'true');
  });

  it('följer muspekaren när rörelse är tillåten', () => {
    prefersReducedMotion(false);
    const field = renderField();
    expect(field).toHaveAttribute('data-motion', 'interactive');

    fireEvent.pointerMove(window, { clientX: 120, clientY: 80 });

    expect(pointerX(field)).toBe('120px');
    expect(field.style.getPropertyValue('--pointer-y')).toBe('80px');
  });

  it('visar en statisk variant vid prefers-reduced-motion', () => {
    prefersReducedMotion(true);
    const field = renderField();
    expect(field).toHaveAttribute('data-motion', 'static');
    expect(field).toHaveAttribute('aria-hidden', 'true');

    fireEvent.pointerMove(window, { clientX: 120, clientY: 80 });

    expect(pointerX(field)).toBe('');
  });

  it('pausas när det inte syns och fortsätter när det syns igen', () => {
    prefersReducedMotion(false);
    const observer = stubIntersectionObserver();
    const field = renderField();

    observer.setVisible(false);
    fireEvent.pointerMove(window, { clientX: 120, clientY: 80 });
    expect(pointerX(field)).toBe('');

    observer.setVisible(true);
    fireEvent.pointerMove(window, { clientX: 200, clientY: 40 });
    expect(pointerX(field)).toBe('200px');
  });

  it('slutar lyssna när komponenten tas bort', () => {
    prefersReducedMotion(false);
    const { unmount } = render(<HeroField />);
    const remove = vi.spyOn(window, 'removeEventListener');
    unmount();
    expect(remove).toHaveBeenCalledWith('pointermove', expect.any(Function));
    remove.mockRestore();
  });
});
