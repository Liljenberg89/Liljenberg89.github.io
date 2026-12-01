import { createBrowserRouter } from 'react-router';
import { routes } from './routes';

/**
 * The site may live under a sub-path on GitHub Pages (e.g. /portfolio/).
 * Vite sets BASE_URL from `base`, so routes and links follow it.
 */
export function createAppRouter() {
  return createBrowserRouter(routes, { basename: import.meta.env.BASE_URL });
}
