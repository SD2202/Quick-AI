// ============================================================
// Model Ranker – Ranks available models based on task suitability
// ============================================================
const { getAvailableAdapters } = require('../adapters');

// Model capability scores by intent (0-10 scale)
const MODEL_SCORES = {
  openai: {
    coding:           9,
    creative_writing: 8,
    data_analysis:    8,
    reasoning:        9,
    general_qa:       9,
    math:             8,
    speed:            8,
    cost:             6 // higher = cheaper
  },
  gemini: {
    coding:           7,
    creative_writing: 7,
    data_analysis:    8,
    reasoning:        8,
    general_qa:       8,
    math:             8,
    speed:            9,
    cost:             9
  },
  claude: {
    coding:           9,
    creative_writing: 9,
    data_analysis:    7,
    reasoning:        10,
    general_qa:       9,
    math:             8,
    speed:            7,
    cost:             5
  }
};

/**
 * Rank available models for a given intent
 * @param {string} intent – classified intent category
 * @param {Object} options – { prioritize: 'accuracy' | 'speed' | 'cost' }
 * @returns {Array<{ name, score, available }>}
 */
function rankModels(intent, options = {}) {
  const available = getAvailableAdapters();
  const priority = options.prioritize || 'accuracy';

  const ranked = available.map(adapter => {
    const scores = MODEL_SCORES[adapter.name] || {};
    let finalScore = scores[intent] || 5;

    // Apply priority weighting
    switch (priority) {
      case 'speed':
        finalScore = finalScore * 0.5 + (scores.speed || 5) * 0.5;
        break;
      case 'cost':
        finalScore = finalScore * 0.5 + (scores.cost || 5) * 0.5;
        break;
      case 'accuracy':
      default:
        // pure task-based score
        break;
    }

    return {
      name: adapter.name,
      displayName: adapter.displayName,
      score: Math.round(finalScore * 10) / 10,
      available: true
    };
  });

  // Sort by score descending
  ranked.sort((a, b) => b.score - a.score);

  // If no models are available, return a fallback list
  if (ranked.length === 0) {
    return Object.keys(MODEL_SCORES).map(name => ({
      name,
      displayName: name,
      score: MODEL_SCORES[name][intent] || 5,
      available: false
    }));
  }

  return ranked;
}

module.exports = { rankModels, MODEL_SCORES };
