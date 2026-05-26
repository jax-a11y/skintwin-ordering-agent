import { describe, it, expect } from 'vitest';
import { searchMenu } from '../../mastra/tools/search-menu.js';
import { isValidationError } from '@mastra/core/tools';

async function execSearch(query: string) {
  const result = await searchMenu.execute!({ query } as any, {} as any);
  if (isValidationError(result)) throw new Error(result.message);
  return result;
}

describe('searchMenu tool', () => {
  it('finds jollof rice by name', async () => {
    const results = await execSearch('jollof');
    expect(results.length).toBeGreaterThan(0);
    expect(results[0].name.toLowerCase()).toContain('jollof');
  });

  it('finds items by category', async () => {
    const results = await execSearch('drinks');
    expect(results.length).toBeGreaterThan(0);
    for (const item of results) {
      expect(item.category.toLowerCase()).toContain('drink');
    }
  });

  it('finds items by partial description', async () => {
    const results = await execSearch('smoky');
    expect(results.length).toBeGreaterThan(0);
  });

  it('returns an empty array for a completely unknown query', async () => {
    const results = await execSearch('sushi');
    expect(results).toHaveLength(0);
  });

  it('each result contains required fields', async () => {
    const results = await execSearch('rice');
    for (const item of results) {
      expect(item).toHaveProperty('name');
      expect(item).toHaveProperty('category');
      expect(item).toHaveProperty('description');
      expect(item).toHaveProperty('sizes');
      expect(Array.isArray(item.sizes)).toBe(true);
    }
  });

  it('each size contains label and price_ghs', async () => {
    const results = await execSearch('waakye');
    expect(results.length).toBeGreaterThan(0);
    for (const item of results) {
      for (const size of item.sizes) {
        expect(size).toHaveProperty('label');
        expect(size).toHaveProperty('price_ghs');
        expect(typeof size.price_ghs).toBe('number');
        expect(size.price_ghs).toBeGreaterThan(0);
      }
    }
  });

  it('is case-insensitive', async () => {
    const lower = await execSearch('jollof rice');
    const upper = await execSearch('JOLLOF RICE');
    expect(lower.length).toBe(upper.length);
  });
});
