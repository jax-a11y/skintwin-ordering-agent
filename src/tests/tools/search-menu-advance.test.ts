import { describe, it, expect } from 'vitest';
import { searchMenuAdvance } from '../../mastra/tools/search-menu-advance.js';
import { isValidationError } from '@mastra/core/tools';

async function execSearch(query: string, limit = 5) {
  const result = await searchMenuAdvance.execute!({ query, limit } as any, {} as any);
  if (isValidationError(result)) throw new Error(result.message);
  return result;
}

describe('searchMenuAdvance tool', () => {
  it('returns the restaurant name', async () => {
    const result = await execSearch('jollof');
    expect(result.restaurant).toBe("Mama Asante's Chop Bar");
  });

  it('returns GHS as the currency', async () => {
    const result = await execSearch('rice');
    expect(result.currency).toBe('GHS');
  });

  it('echoes the query in the result', async () => {
    const result = await execSearch('kelewele');
    expect(result.query).toBe('kelewele');
  });

  it('exact name match scores highest', async () => {
    const result = await execSearch('Jollof Rice');
    expect(result.matches.length).toBeGreaterThan(0);
    expect(result.matches[0].name).toBe('Jollof Rice');
  });

  it('respects the limit parameter', async () => {
    const result = await execSearch('rice', 2);
    expect(result.matches.length).toBeLessThanOrEqual(2);
  });

  it('reports correct totalMatches count', async () => {
    const result = await execSearch('jollof', 10);
    expect(result.totalMatches).toBe(result.matches.length);
  });

  it('matched items have matchScore > 0', async () => {
    const result = await execSearch('banku');
    for (const item of result.matches) {
      expect(item.matchScore).toBeGreaterThan(0);
    }
  });

  it('suggestions do not overlap with matches', async () => {
    const result = await execSearch('jollof');
    const matchIds = new Set(result.matches.map(m => m.id));
    for (const suggestion of result.suggestions) {
      expect(matchIds.has(suggestion.id)).toBe(false);
    }
  });

  it('returns no matches for unknown query and provides suggestions instead', async () => {
    const result = await execSearch('sushi');
    expect(result.totalMatches).toBe(0);
    expect(result.suggestions.length).toBeGreaterThan(0);
  });

  it('each matched item includes availability flag', async () => {
    const result = await execSearch('rice', 10);
    for (const item of result.matches) {
      expect(typeof item.available).toBe('boolean');
    }
  });

  it('matched items are sorted by descending matchScore', async () => {
    const result = await execSearch('rice', 10);
    for (let i = 1; i < result.matches.length; i++) {
      expect(result.matches[i - 1].matchScore).toBeGreaterThanOrEqual(result.matches[i].matchScore);
    }
  });

  it('multi-word query still returns relevant results', async () => {
    const result = await execSearch('fried rice');
    expect(result.matches.length).toBeGreaterThan(0);
    const names = result.matches.map(m => m.name.toLowerCase());
    expect(names.some(n => n.includes('fried') || n.includes('rice'))).toBe(true);
  });
});
