import { describe, expect, it } from 'vitest';
import { fallbackAsset } from './spa-fallback.ts';

describe('fallbackAsset', () => {
  it('skapar 404.html med samma innehåll som index.html', () => {
    const html = '<!doctype html><div id="root"></div>';

    expect(
      fallbackAsset({ 'index.html': { type: 'asset', source: html } }),
    ).toEqual({ type: 'asset', fileName: '404.html', source: html });
  });

  it('kastar ett fel när index.html saknas i bygget', () => {
    expect(() => fallbackAsset({})).toThrow(/index\.html/);
  });

  it('kastar ett fel när index.html inte är en asset', () => {
    expect(() => fallbackAsset({ 'index.html': { type: 'chunk' } })).toThrow(
      /index\.html/,
    );
  });
});
