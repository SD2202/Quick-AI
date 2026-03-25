// ============================================================
// Model Routes – List models, check status, set preferences
// ============================================================
const express = require('express');
const auth = require('../middleware/auth');
const { getAdaptersStatus } = require('../ai/adapters');
const { MODEL_SCORES } = require('../ai/engine/modelRanker');
const User = require('../models/User');

const router = express.Router();

// ──────────────────────────────────────────────
// GET /api/models – List all models and their status
// ──────────────────────────────────────────────
router.get('/', auth, async (req, res) => {
  const status = getAdaptersStatus();

  // Enrich with capability scores
  const models = status.map(s => ({
    ...s,
    capabilities: MODEL_SCORES[s.name] || {},
    costPerInputToken: s.name === 'openai' ? 0.00015 : s.name === 'claude' ? 0.003 : 0.000125,
    costPerOutputToken: s.name === 'openai' ? 0.0006 : s.name === 'claude' ? 0.015 : 0.000375
  }));

  res.json({ models });
});

// ──────────────────────────────────────────────
// GET /api/models/status – Check API connectivity
// ──────────────────────────────────────────────
router.get('/status', auth, async (req, res) => {
  const status = getAdaptersStatus();
  res.json({ models: status });
});

// ──────────────────────────────────────────────
// POST /api/models/select – Set user's preferred model
// ──────────────────────────────────────────────
router.post('/select', auth, async (req, res, next) => {
  try {
    const { defaultModel, defaultMode } = req.body;

    const update = {};
    if (defaultModel) update['preferences.defaultModel'] = defaultModel;
    if (defaultMode) update['preferences.defaultMode'] = defaultMode;

    const user = await User.findByIdAndUpdate(
      req.userId,
      { $set: update },
      { new: true }
    ).select('-password');

    res.json({ user });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
