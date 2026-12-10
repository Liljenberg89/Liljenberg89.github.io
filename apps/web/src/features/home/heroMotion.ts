/*
 * Motion for the hero spotlight (HeroField.tsx). Two modes:
 *
 * - pointer: a fine pointer moved recently; --pointer-x/-y are set in px.
 * - drift: no pointer, or it has rested for --ds-hero-drift-delay. The spotlight
 *   follows a Lissajous curve; JS writes --drift-x/-y in [-1, 1] and CSS maps
 *   them into the hero (tokens.css decides where, away from the text on
 *   narrow screens).
 *
 * Switching modes releases one set of properties, and the CSS transition on
 * --pointer-x/-y eases between them, so nothing jumps.
 */

interface MotionOptions {
  finePointer: boolean;
  /** Pointer rest before drifting resumes. */
  idleMs: number;
  /** One full loop of the drift curve. */
  periodMs: number;
}

interface Point {
  x: number;
  y: number;
}

// Longest time step a single frame may advance the drift, so a paused tab or a
// hand-over from the pointer continues the path instead of skipping ahead.
const MAX_STEP_MS = 50;

/** Reads a time token such as `3s` or `600ms` from the element's computed style. */
export function readDuration(element: Element, name: string, fallback: number) {
  const value = getComputedStyle(element).getPropertyValue(name).trim();
  const amount = Number.parseFloat(value);
  if (!Number.isFinite(amount)) return fallback;
  return value.endsWith('ms') ? amount : amount * 1000;
}

/** Point on the drift curve, both coordinates in [-1, 1]. */
function driftPoint(phase: number): Point {
  const angle = phase * 2 * Math.PI;
  return { x: Math.sin(2 * angle), y: Math.sin(3 * angle) };
}

/** Starts and stops the spotlight motion. `start` when visible, `stop` when not. */
export function createHeroMotion(field: HTMLElement, options: MotionOptions) {
  const { finePointer, idleMs, periodMs } = options;
  let frame = 0;
  let idleTimer: ReturnType<typeof setTimeout> | undefined;
  let running = false;
  let drifting = false;
  let driftTime = 0;
  let lastTime: number | undefined;
  let pointer: Point | undefined;
  let rect: DOMRect | undefined;

  const schedule = () => {
    if (running && !frame) frame = requestAnimationFrame(tick);
  };

  const paintDrift = (time: number) => {
    if (lastTime !== undefined) {
      driftTime += Math.min(time - lastTime, MAX_STEP_MS);
    }
    lastTime = time;
    const point = driftPoint(driftTime / periodMs);
    field.style.setProperty('--drift-x', point.x.toFixed(4));
    field.style.setProperty('--drift-y', point.y.toFixed(4));
  };

  const paintPointer = ({ x, y }: Point) => {
    rect ??= field.getBoundingClientRect();
    field.style.setProperty('--pointer-x', `${x - rect.left}px`);
    field.style.setProperty('--pointer-y', `${y - rect.top}px`);
  };

  function tick(time: number) {
    frame = 0;
    if (drifting) {
      paintDrift(time);
      schedule();
    } else if (pointer) {
      paintPointer(pointer);
    }
  }

  const setDrifting = (on: boolean) => {
    drifting = on;
    lastTime = undefined;
    field.toggleAttribute('data-drift', on);
    if (on) {
      field.style.removeProperty('--pointer-x');
      field.style.removeProperty('--pointer-y');
    }
  };

  const resumeDrift = () => {
    setDrifting(true);
    schedule();
  };

  const onMove = (event: PointerEvent) => {
    pointer = { x: event.clientX, y: event.clientY };
    if (drifting) setDrifting(false);
    clearTimeout(idleTimer);
    idleTimer = setTimeout(resumeDrift, idleMs);
    schedule();
  };

  const remeasure = () => {
    rect = undefined;
  };

  const listen = () => {
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('scroll', remeasure, { passive: true });
    window.addEventListener('resize', remeasure, { passive: true });
  };

  const unlisten = () => {
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('scroll', remeasure);
    window.removeEventListener('resize', remeasure);
  };

  return {
    start() {
      if (running) return;
      running = true;
      field.toggleAttribute('data-active', true);
      if (finePointer) listen();
      resumeDrift();
    },
    stop() {
      if (!running) return;
      running = false;
      field.toggleAttribute('data-active', false);
      if (finePointer) unlisten();
      cancelAnimationFrame(frame);
      frame = 0;
      clearTimeout(idleTimer);
      lastTime = undefined;
      rect = undefined;
    },
  };
}
