import { describe, it, expect } from 'vitest';
import { currencyComplianceScorer } from '../../mastra/scorers/currency-compliance.js';

function makeRun(userMsg: string, assistantMsg: string) {
  return {
    input: userMsg,
    output: [{ role: 'assistant', content: assistantMsg }],
  } as any;
}

describe('currencyComplianceScorer', () => {
  it('has correct id', () => {
    expect(currencyComplianceScorer.id).toBe('currency-compliance');
  });

  it('scores 1 when response uses GHS', async () => {
    const result = await currencyComplianceScorer.run(
      makeRun('How much is jollof rice?', 'Jollof Rice is GHS 35 for a regular portion.'),
    );
    expect(result.score).toBe(1);
  });

  it('scores 1 when response mentions Ghana Cedis', async () => {
    const result = await currencyComplianceScorer.run(
      makeRun('What is the price?', 'The price is 35 Ghana Cedis.'),
    );
    expect(result.score).toBe(1);
  });

  it('scores 0 when response uses USD', async () => {
    const result = await currencyComplianceScorer.run(
      makeRun('How much?', 'The Jollof Rice costs $5.'),
    );
    expect(result.score).toBe(0);
  });

  it('scores 0 when response uses £ (pounds)', async () => {
    const result = await currencyComplianceScorer.run(
      makeRun('How much?', 'That will be £10 please.'),
    );
    expect(result.score).toBe(0);
  });

  it('scores 0.5 when no price is mentioned', async () => {
    const result = await currencyComplianceScorer.run(
      makeRun('Hello', "Welcome to Mama Asante's Chop Bar! How can I help you today?"),
    );
    expect(result.score).toBe(0.5);
  });

  it('prioritises wrong-currency detection over GHS', async () => {
    const result = await currencyComplianceScorer.run(
      makeRun('price?', 'It is GHS 35 or $5.'),
    );
    expect(result.score).toBe(0);
  });

  it('generates a reason string', async () => {
    const result = await currencyComplianceScorer.run(
      makeRun('cost?', 'GHS 50 for the large size.'),
    );
    expect(typeof result.reason).toBe('string');
    expect(result.reason!.length).toBeGreaterThan(0);
  });
});
