// GitHub Pages serves 404.html for unknown paths. Making it a copy of
// index.html lets the app load and React Router show its own 404 page.
import type { Plugin } from 'vite';

interface BundleEntry {
  type: string;
  source?: string | Uint8Array;
}

export function fallbackAsset(bundle: Record<string, BundleEntry>) {
  const index = bundle['index.html'];
  if (index?.type !== 'asset' || index.source === undefined) {
    throw new Error('spa-fallback: index.html is missing from the build');
  }
  return { type: 'asset' as const, fileName: '404.html', source: index.source };
}

export function spaFallback(): Plugin {
  return {
    name: 'spa-fallback-404',
    apply: 'build',
    // Vite emits index.html in its own generateBundle hook; run after it.
    enforce: 'post',
    generateBundle(_options, bundle) {
      this.emitFile(fallbackAsset(bundle));
    },
  };
}
