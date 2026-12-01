import { describe, expect, it } from 'vitest';
import { content } from './content';
import { contentSchema } from './schema';

describe('content', () => {
  it('är giltig enligt schemat', () => {
    expect(contentSchema.safeParse(content).success).toBe(true);
  });

  it('visar inget telefonnummer', () => {
    expect(JSON.stringify(content)).not.toMatch(/\+46|070/);
  });
});
