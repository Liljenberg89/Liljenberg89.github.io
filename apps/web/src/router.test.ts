import { afterEach, describe, expect, it, vi } from 'vitest';
import { createAppRouter } from './router';

describe('createAppRouter', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('använder BASE_URL som basename', () => {
    vi.stubEnv('BASE_URL', '/portfolio/');

    const router = createAppRouter();

    expect(router.basename).toBe('/portfolio/');
    router.dispose();
  });

  it('använder / som basename på roten', () => {
    vi.stubEnv('BASE_URL', '/');

    const router = createAppRouter();

    expect(router.basename).toBe('/');
    router.dispose();
  });
});
