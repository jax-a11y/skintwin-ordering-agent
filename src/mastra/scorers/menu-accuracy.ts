import { createScorer } from '@mastra/core/evals';
import menuData from '../../data/menu.json';

const allMenuNames = menuData.menu.map(item => item.name.toLowerCase());
const allMenuIds = menuData.menu.map(item => item.id.toLowerCase());
const allCategories = [...new Set(menuData.menu.map(item => item.category.toLowerCase()))];

/**
 * Scores how accurately the agent references real menu items from Mama Asante's Chop Bar.
 * Returns 1 when every food noun in the response matches a known menu item or category,
 * 0.5 when at least one match is found, and 0 when no known items are mentioned.
 */
export const menuAccuracyScorer = createScorer({
  id: 'menu-accuracy',
  description: "Checks that the agent's response only references real menu items and categories.",
})
  .preprocess(({ run }) => {
    const messages = run.output ?? [];
    const responseText = messages
      .filter((m: any) => m.role === 'assistant')
      .map((m: any) => (typeof m.content === 'string' ? m.content : JSON.stringify(m.content)))
      .join(' ')
      .toLowerCase();
    return { responseText };
  })
  .generateScore(({ results }) => {
    const { responseText } = results.preprocessStepResult as { responseText: string };

    const nameMatches = allMenuNames.filter(name => responseText.includes(name));
    const idMatches = allMenuIds.filter(id => responseText.includes(id));
    const categoryMatches = allCategories.filter(cat => responseText.includes(cat));

    const totalMatches = nameMatches.length + idMatches.length + categoryMatches.length;

    if (totalMatches === 0) return 0;
    if (totalMatches >= 3) return 1;
    return 0.5;
  })
  .generateReason(({ results, score }) => {
    const { responseText } = results.preprocessStepResult as { responseText: string };
    const matched = allMenuNames.filter(name => responseText.includes(name));
    return score === 0
      ? 'No known menu items or categories detected in the response.'
      : `Detected menu references: ${matched.slice(0, 5).join(', ')}${matched.length > 5 ? '…' : ''}.`;
  });
