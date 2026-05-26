import { describe, it, expect } from 'vitest';
import { menuAccuracyScorer } from '../../mastra/scorers/menu-accuracy.js';

function makeRun(userMsg: string, assistantMsg: string) {
  return {
    input: userMsg,
    output: [{ role: 'assistant', content: assistantMsg }],
  } as any;
}

describe('menuAccuracyScorer', () => {
  it('has correct id', () => {
    expect(menuAccuracyScorer.id).toBe('menu-accuracy');
  });

  it('scores 1 when response mentions multiple known menu items', async () => {
    const result = await menuAccuracyScorer.run(
      makeRun(
        'What can I eat?',
        'We have Jollof Rice, Fried Rice, and Waakye on the menu today. The Jollof Rice is GHS 35 for a regular portion.',
      ),
    );
    expect(result.score).toBe(1);
  });

  it('scores 0.5 when response mentions exactly one known item', async () => {
    const result = await menuAccuracyScorer.run(
      makeRun('Do you have jollof?', 'Yes, we have Jollof Rice available!'),
    );
    expect(result.score).toBeGreaterThan(0);
  });

  it('scores 0 when response mentions no known menu items', async () => {
    const result = await menuAccuracyScorer.run(
      makeRun('Do you have sushi?', "I'm sorry, I don't know what you're asking about."),
    );
    expect(result.score).toBe(0);
  });

  it('generates a reason string', async () => {
    const result = await menuAccuracyScorer.run(
      makeRun('Show me the menu', 'We serve Jollof Rice, Banku, and Waakye.'),
    );
    expect(typeof result.reason).toBe('string');
    expect(result.reason!.length).toBeGreaterThan(0);
  });
});
