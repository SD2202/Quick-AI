// ============================================================
// AI Routing Routes – Direct AI query with mode selection
// ============================================================
const express = require('express');
const auth = require('../middleware/auth');
const decisionEngine = require('../ai/engine/decisionEngine');
const { classifyIntent } = require('../ai/engine/intentClassifier');
const { rankModels } = require('../ai/engine/modelRanker');
const { aiLimiter } = require('../middleware/rateLimiter');

const router = express.Router();

// ──────────────────────────────────────────────
// POST /api/ai/route – Process a query through the AI pipeline
// Accepts: { message, mode, model, prioritize }
// ──────────────────────────────────────────────
router.post('/route', auth, aiLimiter, async (req, res, next) => {
  try {
    const { message, mode, model, prioritize } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({ error: 'Message is required' });
    }

    const messages = [
      { role: 'system', content: 'You are a helpful AI assistant.' },
      { role: 'user', content: message }
    ];

    const result = await decisionEngine.process(messages, {
      mode: mode || 'single',
      model: model || 'auto',
      prioritize: prioritize || 'accuracy'
    });

    res.json(result);
  } catch (error) {
    next(error);
  }
});

// ──────────────────────────────────────────────
// POST /api/ai/classify – Classify intent without executing
// ──────────────────────────────────────────────
router.post('/classify', auth, async (req, res) => {
  const { message } = req.body;
  if (!message) return res.status(400).json({ error: 'Message is required' });

  const result = classifyIntent(message);
  const ranked = rankModels(result.intent);

  res.json({ intent: result, rankedModels: ranked });
});

module.exports = router;
