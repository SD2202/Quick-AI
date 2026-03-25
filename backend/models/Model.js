// ============================================================
// Model Schema – stores AI model metadata & cost metrics
// ============================================================
const mongoose = require('mongoose');

const modelSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true
  },
  provider: {
    type: String,
    required: true,
    enum: ['openai', 'gemini', 'claude']
  },
  modelId: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['active', 'inactive', 'error'],
    default: 'active'
  },
  costPerInputToken: {
    type: Number,
    default: 0
  },
  costPerOutputToken: {
    type: Number,
    default: 0
  },
  avgLatency: {
    type: Number, // ms
    default: 0
  },
  capabilities: [{
    type: String,
    enum: ['coding', 'creative_writing', 'data_analysis', 'general_qa', 'reasoning', 'math']
  }],
  maxTokens: {
    type: Number,
    default: 4096
  },
  isDefault: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Model', modelSchema);
