import { act, fireEvent, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { HeroField } from './HeroField';

interface MediaOptions {
  reducedMotion?: boolean;
  finePointer?: boolean;
}

function stubMedia({
  reducedMotion = false,
  finePointer = true,
}: MediaOptions) {
  vi.stubGlobal(
    'matchMedia',
    (query: string) =>
      ({
        matches:
          (query === '(prefers-reduced-motion: reduce)' && reducedMotion) ||
          (query === '(hover: hover) and (pointer: fine)' && finePointer),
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
      act(() => {
        this.callback(
          [{ isIntersecting } as IntersectionObserverEntry],
          {} as IntersectionObserver,
        );
      });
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

/** Animation frames are queued and run one batch at a time by the test. */
let pendingFrames = new Map<number, FrameRequestCallback>();
let nextFrameId = 1;
let now = 0;

function runFrame(elapsed = 100) {
  now += elapsed;
  const frames = [...pendingFrames.values()];
  pendingFrames = new Map();
  act(() => {
    for (const callback of frames) callback(now);
  });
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

function driftX(field: HTMLElement) {
  return field.style.getPropertyValue('--drift-x');
}

function movePointer(x: number, y: number) {
  fireEvent.pointerMove(window, { clientX: x, clientY: y });
}

beforeEach(() => {
  pendingFrames = new Map();
  now = 0;
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    const id = nextFrameId++;
    pendingFrames.set(id, callback);
    return id;
  });
  vi.stubGlobal('cancelAnimationFrame', (id: number) => {
    pendingFrames.delete(id);
  });
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('signaturelementet i hero', () => {
  it('är dolt för hjälpmedel', () => {
    stubMedia({});
    const field = renderField();
    expect(field).toHaveAttribute('aria-hidden', 'true');
  });

  it('följer muspekaren när rörelse är tillåten', () => {
    stubMedia({});
    const field = renderField();
    expect(field).toHaveAttribute('data-motion', 'interactive');

    movePointer(120, 80);
    runFrame();

    expect(pointerX(field)).toBe('120px');
    expect(field.style.getPropertyValue('--pointer-y')).toBe('80px');
  });

  it('visar en statisk variant vid prefers-reduced-motion', () => {
    stubMedia({ reducedMotion: true });
    const field = renderField();
    expect(field).toHaveAttribute('data-motion', 'static');
    expect(field).toHaveAttribute('aria-hidden', 'true');

    movePointer(120, 80);
    runFrame();

    expect(pointerX(field)).toBe('');
  });

  it('pausas när det inte syns och fortsätter när det syns igen', () => {
    stubMedia({});
    const observer = stubIntersectionObserver();
    const field = renderField();

    observer.setVisible(false);
    movePointer(120, 80);
    runFrame();
    expect(pointerX(field)).toBe('');

    observer.setVisible(true);
    movePointer(200, 40);
    runFrame();
    expect(pointerX(field)).toBe('200px');
  });

  it('slutar lyssna när komponenten tas bort', () => {
    stubMedia({});
    const { unmount } = render(<HeroField />);
    const remove = vi.spyOn(window, 'removeEventListener');
    unmount();
    expect(remove).toHaveBeenCalledWith('pointermove', expect.any(Function));
    remove.mockRestore();
  });

  it('mäter elementet en gång och igen först efter scroll', () => {
    stubMedia({});
    const field = renderField();
    const measure = vi.spyOn(field, 'getBoundingClientRect');

    movePointer(10, 10);
    runFrame();
    movePointer(20, 20);
    runFrame();
    expect(measure).toHaveBeenCalledTimes(1);

    fireEvent.scroll(window);
    movePointer(30, 30);
    runFrame();
    expect(measure).toHaveBeenCalledTimes(2);
  });
});

describe('drift utan pekare', () => {
  it('driver strålkastaren när pekaren inte rört sig', () => {
    stubMedia({});
    const field = renderField();
    expect(field).toHaveAttribute('data-drift');

    runFrame();
    const first = driftX(field);
    runFrame();
    runFrame();

    expect(first).not.toBe('');
    expect(driftX(field)).not.toBe(first);
  });

  it('driver alltid på touch och lyssnar inte på pekaren', () => {
    stubMedia({ finePointer: false });
    const add = vi.spyOn(window, 'addEventListener');
    const field = renderField();

    movePointer(120, 80);
    runFrame();

    expect(field).toHaveAttribute('data-drift');
    expect(pointerX(field)).toBe('');
    expect(add).not.toHaveBeenCalledWith(
      'pointermove',
      expect.any(Function),
      expect.anything(),
    );
    add.mockRestore();
  });

  it('låter pekaren ta över och återupptar driften efter en paus', () => {
    stubMedia({});
    const field = renderField();
    runFrame();

    movePointer(120, 80);
    runFrame();
    expect(field).not.toHaveAttribute('data-drift');
    expect(pointerX(field)).toBe('120px');

    act(() => {
      vi.advanceTimersByTime(10_000);
    });
    expect(field).toHaveAttribute('data-drift');
    runFrame();
    // The pointer position is released so the CSS transition eases to the drift path.
    expect(pointerX(field)).toBe('');
  });

  it('fortsätter driften där den slutade i stället för att hoppa', () => {
    stubMedia({});
    const field = renderField();
    runFrame();
    runFrame();
    expect(driftX(field)).not.toBe('');
    const before = Number(driftX(field));

    movePointer(120, 80);
    runFrame();
    act(() => {
      vi.advanceTimersByTime(10_000);
    });
    runFrame(10_000);
    runFrame();

    // One normal frame step at most, despite the long pause in between.
    expect(Math.abs(Number(driftX(field)) - before)).toBeLessThan(0.1);
  });

  it('animerar ingenting vid reducerad rörelse', () => {
    stubMedia({ reducedMotion: true });
    const field = renderField();
    runFrame();

    expect(field).not.toHaveAttribute('data-drift');
    expect(field).not.toHaveAttribute('data-active');
    expect(driftX(field)).toBe('');
    expect(pendingFrames.size).toBe(0);
  });

  it('kör ingenting när elementet är utanför bild', () => {
    stubMedia({});
    const observer = stubIntersectionObserver();
    const field = renderField();

    expect(pendingFrames.size).toBe(0);
    observer.setVisible(true);
    expect(field).toHaveAttribute('data-active');
    runFrame();
    expect(pendingFrames.size).toBe(1);

    observer.setVisible(false);
    expect(pendingFrames.size).toBe(0);
    expect(field).not.toHaveAttribute('data-active');
    const parked = driftX(field);
    act(() => {
      vi.advanceTimersByTime(10_000);
    });
    expect(pendingFrames.size).toBe(0);
    expect(driftX(field)).toBe(parked);
  });
});
