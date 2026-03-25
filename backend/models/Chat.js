// ============================================================
// Chat Model – stores conversation sessions & messages
// ============================================================
const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  role: {
    type: String,
    enum: ['user', 'assistant', 'system'],
    required: true
  },
  content: {
    type: String,
    required: true
  },
  model: {
    type: String,
    default: null
  },
  tokens: {
    prompt: { type: Number, default: 0 },
    completion: { type: Number, default: 0 }
  },
  latency: {
    type: Number, // ms
    default: 0
  },
  timestamp: {
    type: Date,
    default: Date.now
  }
});

const chatSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  title: {
    type: String,
    default: 'New Chat'
  },
  messages: [messageSchema],
  modelUsed: {
    type: String,
    default: 'auto'
  },
  mode: {
    type: String,
    enum: ['single', 'compare', 'ensemble'],
    default: 'single'
  },
  totalTokens: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Chat', chatSchema);
