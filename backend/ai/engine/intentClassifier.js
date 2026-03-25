// ============================================================
// Intent Classifier – Keyword & pattern-based NLP classification
// Classifies user input into task categories
// ============================================================

// Keyword patterns for each intent category
const INTENT_PATTERNS = {
  coding: {
    keywords: [
      'code', 'program', 'function', 'debug', 'error', 'bug', 'script',
      'algorithm', 'api', 'database', 'sql', 'html', 'css', 'javascript',
      'python', 'java', 'react', 'node', 'compile', 'runtime', 'syntax',
      'class', 'object', 'array', 'loop', 'variable', 'import', 'export',
      'git', 'deploy', 'server', 'frontend', 'backend', 'framework',
      'npm', 'package', 'library', 'regex', 'json', 'xml', 'rest',
      'graphql', 'typescript', 'component', 'hook', 'state', 'redux'
    ],
    patterns: [
      /write\s+(a\s+)?(code|program|function|script|class)/i,
      /fix\s+(this|the|my)\s+(code|bug|error)/i,
      /how\s+to\s+(implement|code|build|create|make)/i,
      /```[\s\S]*```/,
      /\b(const|let|var|function|def|class|import)\b/
    ],
    weight: 1.0
  },
  creative_writing: {
    keywords: [
      'write', 'story', 'poem', 'essay', 'article', 'blog', 'creative',
      'narrative', 'fiction', 'content', 'copy', 'draft', 'rewrite',
      'headline', 'tagline', 'slogan', 'script', 'dialogue', 'character',
      'plot', 'setting', 'description', 'metaphor', 'tone', 'style',
      'email', 'letter', 'proposal', 'summary', 'paraphrase'
    ],
    patterns: [
      /write\s+(a\s+)?(story|poem|essay|article|blog|email|letter)/i,
      /create\s+(a\s+)?(narrative|content|copy|draft)/i,
      /help\s+me\s+write/i
    ],
    weight: 0.9
  },
  data_analysis: {
    keywords: [
      'data', 'analysis', 'analyze', 'chart', 'graph', 'statistics',
      'dataset', 'csv', 'excel', 'visualization', 'trend', 'pattern',
      'correlation', 'regression', 'mean', 'median', 'average',
      'percentage', 'calculate', 'compute', 'metric', 'dashboard',
      'report', 'insight', 'forecast', 'predict', 'model'
    ],
    patterns: [
      /analyze\s+(this|the|my)\s+(data|dataset|numbers)/i,
      /what\s+(does|do)\s+the\s+data\s+(show|say|indicate)/i,
      /calculate\s+(the)?\s*(average|mean|sum|total)/i
    ],
    weight: 0.85
  },
  reasoning: {
    keywords: [
      'think', 'reason', 'logic', 'argument', 'proof', 'theorem',
      'deduce', 'infer', 'conclude', 'hypothesis', 'evidence',
      'compare', 'contrast', 'evaluate', 'assess', 'judge',
      'pros', 'cons', 'advantage', 'disadvantage', 'tradeoff',
      'philosophy', 'ethics', 'moral', 'debate', 'critical'
    ],
    patterns: [
      /what\s+are\s+the\s+(pros|cons|advantages|disadvantages)/i,
      /compare\s+(and\s+)?(contrast)?/i,
      /why\s+(is|does|do|should|would|could)/i,
      /explain\s+(the\s+)?(reasoning|logic|difference)/i
    ],
    weight: 0.8
  },
  general_qa: {
    keywords: [
      'what', 'who', 'where', 'when', 'how', 'why', 'which',
      'define', 'explain', 'describe', 'tell', 'help', 'know',
      'meaning', 'definition', 'example', 'list', 'suggest',
      'recommend', 'opinion', 'think', 'believe'
    ],
    patterns: [
      /^(what|who|where|when|how|why|which)\s/i,
      /can\s+you\s+(tell|explain|describe|help)/i,
      /what\s+is\s+(a|the|an)/i
    ],
    weight: 0.5 // lower weight – this is the default fallback
  }
};

/**
 * Classify user input into an intent category
 * @param {string} input – the user's message
 * @returns {{ intent: string, confidence: number, scores: Object }}
 */
function classifyIntent(input) {
  const text = input.toLowerCase();
  const scores = {};

  for (const [intent, config] of Object.entries(INTENT_PATTERNS)) {
    let score = 0;

    // Keyword matching
    for (const keyword of config.keywords) {
      if (text.includes(keyword)) {
        score += config.weight;
      }
    }

    // Pattern matching (higher weight)
    for (const pattern of config.patterns) {
      if (pattern.test(text)) {
        score += config.weight * 3;
      }
    }

    scores[intent] = score;
  }

  // Find highest scoring intent
  const sorted = Object.entries(scores).sort((a, b) => b[1] - a[1]);
  const topIntent = sorted[0];
  const totalScore = Object.values(scores).reduce((a, b) => a + b, 0) || 1;

  return {
    intent: topIntent[1] > 0 ? topIntent[0] : 'general_qa',
    confidence: topIntent[1] / totalScore,
    scores
  };
}

module.exports = { classifyIntent };
