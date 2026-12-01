import { describe, expect, it } from 'vitest';
import css from './tokens.css?raw';

type Theme = 'light' | 'dark';

/** Reads `--name: value;` declarations from the first `:root` block. */
function readRootTokens(source: string): Map<string, string> {
  const rootBlock = /:root\s*\{([^}]*)\}/.exec(source)?.[1];
  if (!rootBlock) throw new Error('No :root block in tokens.css');
  const tokens = new Map<string, string>();
  for (const match of rootBlock.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) {
    const [, name, value] = match;
    if (name && value) tokens.set(name, value.trim());
  }
  return tokens;
}

/** Resolves a token to a hex colour, following `var()` and `light-dark()`. */
function resolveColor(
  tokens: Map<string, string>,
  name: string,
  theme: Theme,
): string {
  const value = tokens.get(name);
  if (!value) throw new Error(`Token ${name} is missing`);

  const reference = /^var\((--[\w-]+)\)$/.exec(value);
  if (reference?.[1]) return resolveColor(tokens, reference[1], theme);

  const lightDark =
    /^light-dark\(\s*(#[0-9a-f]{6})\s*,\s*(#[0-9a-f]{6})\s*\)$/i.exec(value);
  if (lightDark?.[1] && lightDark[2]) {
    return theme === 'light' ? lightDark[1] : lightDark[2];
  }

  if (/^#[0-9a-f]{6}$/i.test(value)) return value;
  throw new Error(`Token ${name} is not an opaque hex colour: ${value}`);
}

function relativeLuminance(hex: string): number {
  const channels = [1, 3, 5].map((start) => {
    const value = parseInt(hex.slice(start, start + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  const [r = 0, g = 0, b = 0] = channels;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(a: string, b: string): number {
  const [lighter, darker] = [relativeLuminance(a), relativeLuminance(b)].sort(
    (x, y) => y - x,
  );
  return ((lighter ?? 0) + 0.05) / ((darker ?? 0) + 0.05);
}

const TEXT = 4.5;
const NON_TEXT = 3;

const PAIRS: readonly [foreground: string, background: string, min: number][] =
  [
    ['--color-text', '--color-bg', TEXT],
    ['--color-text', '--color-surface', TEXT],
    ['--color-text-muted', '--color-bg', TEXT],
    ['--color-text-muted', '--color-surface', TEXT],
    ['--color-accent', '--color-bg', TEXT],
    ['--color-accent', '--color-surface', TEXT],
    ['--color-accent-hover', '--color-bg', TEXT],
    ['--color-on-accent', '--color-accent', TEXT],
    ['--color-on-accent', '--color-accent-hover', TEXT],
    ['--color-focus', '--color-bg', NON_TEXT],
    ['--color-focus', '--color-surface', NON_TEXT],
    ['--color-border-strong', '--color-bg', NON_TEXT],
    ['--color-border-strong', '--color-surface', NON_TEXT],
  ];

const tokens = readRootTokens(css);

describe('colour tokens', () => {
  it('reads known hex values from tokens.css', () => {
    expect(resolveColor(tokens, '--color-bg', 'dark')).toBe('#09090b');
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21);
  });

  describe.each<Theme>(['dark', 'light'])('%s theme', (theme) => {
    it.each(PAIRS)('%s on %s meets %d:1', (foreground, background, min) => {
      const ratio = contrastRatio(
        resolveColor(tokens, foreground, theme),
        resolveColor(tokens, background, theme),
      );
      expect(ratio).toBeGreaterThanOrEqual(min);
    });
  });
});
