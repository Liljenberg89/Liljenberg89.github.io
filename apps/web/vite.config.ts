import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';
import { spaFallback } from './scripts/spa-fallback.ts';

// BASE_PATH comes from actions/configure-pages in the deploy workflow:
// "" for a user site (liljenberg89.github.io), "/<repo>" for a project site.
// Trailing slashes are stripped so "/" can never become "//" (a protocol-relative URL).
const basePath = (process.env.BASE_PATH ?? '').replace(/\/+$/, '');
if (!/^(\/[\w.-]+)*$/.test(basePath)) {
  throw new Error(`Invalid BASE_PATH "${basePath}": expected "" or "/<path>"`);
}

export default defineConfig({
  base: `${basePath}/`,
  plugins: [react(), tailwindcss(), spaFallback()],
  test: {
    environment: 'jsdom',
    setupFiles: ['src/test/setup.ts'],
    css: true,
  },
});
