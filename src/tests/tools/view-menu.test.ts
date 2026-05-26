import { describe, it, expect } from 'vitest';
import { viewMenu } from '../../mastra/tools/view-menu.js';
import { isValidationError } from '@mastra/core/tools';

async function execViewMenu() {
  const result = await viewMenu.execute!({} as any, {} as any);
  if (isValidationError(result)) throw new Error(result.message);
  return result;
}

describe('viewMenu tool', () => {
  it('returns a result with the restaurant name', async () => {
    const result = await execViewMenu();
    expect(result.restaurant).toBe("Mama Asante's Chop Bar");
  });

  it('returns categories as a non-empty array', async () => {
    const result = await execViewMenu();
    expect(Array.isArray(result.categories)).toBe(true);
    expect(result.categories.length).toBeGreaterThan(0);
  });

  it('includes all expected categories', async () => {
    const result = await execViewMenu();
    const names = result.categories.map(c => c.category);
    expect(names).toContain('Rice Dishes');
    expect(names).toContain('Soups and Stews');
    expect(names).toContain('Drinks');
    expect(names).toContain('Proteins');
    expect(names).toContain('Swallows');
    expect(names).toContain('Sides and Extras');
  });

  it('each category contains items with required fields', async () => {
    const result = await execViewMenu();
    for (const category of result.categories) {
      expect(category.items.length).toBeGreaterThan(0);
      for (const item of category.items) {
        expect(item).toHaveProperty('name');
        expect(item).toHaveProperty('description');
        expect(item).toHaveProperty('priceRange');
      }
    }
  });

  it('price range is formatted as GHS X - GHS Y', async () => {
    const result = await execViewMenu();
    for (const category of result.categories) {
      for (const item of category.items) {
        expect(item.priceRange).toMatch(/^GHS \d+ - GHS \d+$/);
      }
    }
  });

  it('price range low end is less than or equal to high end', async () => {
    const result = await execViewMenu();
    for (const category of result.categories) {
      for (const item of category.items) {
        const [low, high] = item.priceRange
          .replace(/GHS /g, '')
          .split(' - ')
          .map(Number);
        expect(low).toBeLessThanOrEqual(high);
      }
    }
  });
});
