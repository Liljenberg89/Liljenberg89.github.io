import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ProjectWithStats } from '../../../content/repo-stats';
import { ProjectCard } from './ProjectCard';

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

/** Animation frames are queued and run one batch at a time by the test. */
let pendingFrames = new Map<number, FrameRequestCallback>();
let nextFrameId = 1;

function runFrame() {
  const frames = [...pendingFrames.values()];
  pendingFrames = new Map();
  act(() => {
    for (const callback of frames) callback(0);
  });
}

const project: ProjectWithStats = {
  title: 'Alpha',
  description: 'The alpha project.',
  tech: ['React'],
};

function renderCard() {
  const result = render(<ProjectCard project={project} assetBase="/" />);
  const card = screen.getByRole('article');
  vi.spyOn(card, 'getBoundingClientRect').mockReturnValue({
    left: 100,
    top: 50,
    width: 300,
    height: 200,
  } as DOMRect);
  return { card, unmount: result.unmount };
}

function glow(card: HTMLElement) {
  return [
    card.style.getPropertyValue('--glow-x'),
    card.style.getPropertyValue('--glow-y'),
  ];
}

beforeEach(() => {
  pendingFrames = new Map();
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    const id = nextFrameId++;
    pendingFrames.set(id, callback);
    return id;
  });
  vi.stubGlobal('cancelAnimationFrame', (id: number) => {
    pendingFrames.delete(id);
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('skenet på projektkortet', () => {
  it('följer pekaren över kortet', () => {
    stubMedia({});
    const { card } = renderCard();

    fireEvent.pointerMove(card, { clientX: 160, clientY: 90 });
    runFrame();

    expect(glow(card)).toEqual(['60px', '40px']);
  });

  it('uppdaterar högst en gång per frame', () => {
    stubMedia({});
    const { card } = renderCard();

    fireEvent.pointerMove(card, { clientX: 110, clientY: 60 });
    fireEvent.pointerMove(card, { clientX: 130, clientY: 70 });
    fireEvent.pointerMove(card, { clientX: 150, clientY: 80 });
    expect(pendingFrames.size).toBe(1);
    expect(glow(card)).toEqual(['', '']);

    runFrame();
    expect(glow(card)).toEqual(['50px', '30px']);
  });

  it('sätter ingenting vid reducerad rörelse', () => {
    stubMedia({ reducedMotion: true });
    const { card } = renderCard();

    fireEvent.pointerMove(card, { clientX: 160, clientY: 90 });
    runFrame();

    expect(glow(card)).toEqual(['', '']);
    expect(pendingFrames.size).toBe(0);
  });

  it('sätter ingenting vid grov pekare', () => {
    stubMedia({ finePointer: false });
    const { card } = renderCard();

    fireEvent.pointerMove(card, { clientX: 160, clientY: 90 });
    runFrame();

    expect(glow(card)).toEqual(['', '']);
    expect(pendingFrames.size).toBe(0);
  });

  it('tar bort lyssnaren och väntande frame vid unmount', () => {
    stubMedia({});
    const { card, unmount } = renderCard();
    const remove = vi.spyOn(card, 'removeEventListener');

    fireEvent.pointerMove(card, { clientX: 160, clientY: 90 });
    expect(pendingFrames.size).toBe(1);
    unmount();

    expect(remove).toHaveBeenCalledWith('pointermove', expect.any(Function));
    expect(pendingFrames.size).toBe(0);
  });
});
