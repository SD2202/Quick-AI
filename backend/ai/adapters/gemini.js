// ============================================================
// Gemini Adapter – Google Generative AI SDK
// ============================================================
const { GoogleGenerativeAI } = require('@google/generative-ai');

class GeminiAdapter {
  constructor() {
    this.client = null;
    this.name = 'gemini';
    this.displayName = 'Google Gemini Pro';
    this.modelId = 'gemini-1.5-flash';
  }

  _getClient() {
    if (!this.client) {
      if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'your-gemini-api-key') {
        return null;
      }
      this.client = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    }
    return this.client;
  }

  isAvailable() {
    return !!(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'your-gemini-api-key');
  }

  /**
   * Generate a response from Gemini
   * @param {Array} messages – [{ role, content }]
   * @param {Object} options
   * @returns {{ content, tokens, latency, model }}
   */
  async generateResponse(messages, options = {}) {
    const client = this._getClient();
    if (!client) {
      throw new Error('Gemini API key not configured');
    }

    const start = Date.now();
    const model = client.getGenerativeModel({ model: options.model || this.modelId });

    // Convert chat format: Gemini uses 'user' and 'model' roles
    const history = [];
    let lastUserMessage = '';

    for (const msg of messages) {
      if (msg.role === 'user') {
        lastUserMessage = msg.content;
        history.push({ role: 'user', parts: [{ text: msg.content }] });
      } else if (msg.role === 'assistant') {
        history.push({ role: 'model', parts: [{ text: msg.content }] });
      }
      // system messages are prepended to the first user message
    }

    // Use chat for multi-turn, or simple generate for single turn
    let responseText;
    if (history.length <= 1) {
      const result = await model.generateContent(lastUserMessage);
      responseText = result.response.text();
    } else {
      // Remove last user message from history (it will be sent as the new message)
      const chatHistory = history.slice(0, -1);
      const chat = model.startChat({ history: chatHistory });
      const result = await chat.sendMessage(lastUserMessage);
      responseText = result.response.text();
    }

    const latency = Date.now() - start;

    return {
      content: responseText,
      tokens: {
        prompt: 0,  // Gemini doesn't always return token counts
        completion: 0
      },
      latency,
      model: this.name,
      modelId: this.modelId
    };
  }
}

module.exports = new GeminiAdapter();
