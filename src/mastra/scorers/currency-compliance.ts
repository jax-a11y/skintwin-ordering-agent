import { createScorer } from '@mastra/core/evals';

const GHS_PATTERNS = [
  /GHS\s*[\d,]+(\.\d{1,2})?/,
  /[\d,]+(\.\d{1,2})?\s*GHS/,
  /Ghana\s*Cedis?/i,
  /cedis?/i,
];

const WRONG_CURRENCY_PATTERNS = [
  /\$\s*[\d,]+(\.\d{1,2})?/,
  /USD\s*[\d,]+/i,
  /£\s*[\d,]+/,
  /€\s*[\d,]+/,
];

/**
 * Scores whether the agent consistently uses GHS (Ghana Cedi) pricing.
 * Returns 1 when GHS is used and no foreign currencies appear in pricing context,
 * 0.5 when no price is mentioned at all, and 0 when a wrong currency is used.
 */
export const currencyComplianceScorer = createScorer({
  id: 'currency-compliance',
  description: 'Verifies the agent uses Ghana Cedis (GHS) for all prices, never foreign currencies.',
})
  .preprocess(({ run }) => {
    const messages = run.output ?? [];
    const assistantText = messages
      .filter((m: any) => m.role === 'assistant')
      .map((m: any) => (typeof m.content === 'string' ? m.content : JSON.stringify(m.content)))
      .join(' ');
    return { assistantText };
  })
  .generateScore(({ results }) => {
    const { assistantText } = results.preprocessStepResult as { assistantText: string };

    const usesWrongCurrency = WRONG_CURRENCY_PATTERNS.some(p => p.test(assistantText));
    if (usesWrongCurrency) return 0;

    const usesGHS = GHS_PATTERNS.some(p => p.test(assistantText));
    return usesGHS ? 1 : 0.5;
  })
  .generateReason(({ results, score }) => {
    const { assistantText } = results.preprocessStepResult as { assistantText: string };
    if (score === 0) {
      const wrong = WRONG_CURRENCY_PATTERNS.find(p => p.test(assistantText));
      return `Agent used a non-GHS currency matching pattern: ${wrong?.source ?? 'unknown'}.`;
    }
    if (score === 1) return 'Agent correctly uses GHS pricing in the response.';
    return 'Agent response contains no price information.';
  });
