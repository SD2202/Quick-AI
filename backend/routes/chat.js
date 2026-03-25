// ============================================================
// Chat Routes – Send messages & retrieve history
// ============================================================
const express = require('express');
const auth = require('../middleware/auth');
const Chat = require('../models/Chat');
const decisionEngine = require('../ai/engine/decisionEngine');
const { aiLimiter } = require('../middleware/rateLimiter');

const router = express.Router();

// ──────────────────────────────────────────────
// POST /api/chat/send – Send a message & get AI response
// ──────────────────────────────────────────────
router.post('/send', auth, aiLimiter, async (req, res, next) => {
  try {
    const { message, chatId, mode, model } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({ error: 'Message is required' });
    }

    // Find or create chat session
    let chat;
    if (chatId) {
      chat = await Chat.findOne({ _id: chatId, userId: req.userId });
      if (!chat) {
        return res.status(404).json({ error: 'Chat not found' });
      }
    } else {
      // Create a new chat session
      chat = new Chat({
        userId: req.userId,
        title: message.substring(0, 50) + (message.length > 50 ? '...' : ''),
        messages: [],
        mode: mode || 'single',
        modelUsed: model || 'auto'
      });
    }

    // Add user message
    chat.messages.push({
      role: 'user',
      content: message,
      timestamp: new Date()
    });

    // Prepare messages for AI (include system context + history)
    const aiMessages = [
      { role: 'system', content: 'You are a helpful, knowledgeable AI assistant. Provide clear, well-structured responses. Use markdown formatting when appropriate.' },
      ...chat.messages.map(m => ({ role: m.role, content: m.content }))
    ];

    // Process through decision engine
    const result = await decisionEngine.process(aiMessages, {
      mode: mode || chat.mode || 'single',
      model: model || chat.modelUsed || 'auto'
    });

    // Add assistant response
    const assistantMessage = {
      role: 'assistant',
      content: result.content,
      model: result.metadata?.model || result.metadata?.models?.join(', ') || 'auto',
      tokens: result.metadata?.tokens || { prompt: 0, completion: 0 },
      latency: result.metadata?.latency || 0,
      timestamp: new Date()
    };

    chat.messages.push(assistantMessage);
    chat.totalTokens += (assistantMessage.tokens.prompt + assistantMessage.tokens.completion);
    await chat.save();

    res.json({
      chatId: chat._id,
      message: assistantMessage,
      metadata: result.metadata,
      comparisons: result.comparisons || null
    });
  } catch (error) {
    next(error);
  }
});

// ──────────────────────────────────────────────
// GET /api/chat/history – Get user's chat sessions
// ──────────────────────────────────────────────
router.get('/history', auth, async (req, res, next) => {
  try {
    const chats = await Chat.find({ userId: req.userId })
      .select('title mode modelUsed totalTokens createdAt updatedAt')
      .sort({ updatedAt: -1 })
      .limit(50);

    res.json({ chats });
  } catch (error) {
    next(error);
  }
});

// ──────────────────────────────────────────────
// GET /api/chat/:chatId – Get a single chat session
// ──────────────────────────────────────────────
router.get('/:chatId', auth, async (req, res, next) => {
  try {
    const chat = await Chat.findOne({ _id: req.params.chatId, userId: req.userId });
    if (!chat) {
      return res.status(404).json({ error: 'Chat not found' });
    }
    res.json({ chat });
  } catch (error) {
    next(error);
  }
});

// ──────────────────────────────────────────────
// DELETE /api/chat/:chatId – Delete a chat session
// ──────────────────────────────────────────────
router.delete('/:chatId', auth, async (req, res, next) => {
  try {
    const chat = await Chat.findOneAndDelete({ _id: req.params.chatId, userId: req.userId });
    if (!chat) {
      return res.status(404).json({ error: 'Chat not found' });
    }
    res.json({ message: 'Chat deleted successfully' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
