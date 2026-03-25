// ============================================================
// OpenAI Adapter – Chat completions via OpenAI SDK
// ============================================================
const OpenAI = require('openai');

class OpenAIAdapter {
  constructor() {
    this.client = null;
    this.name = 'openai';
    this.displayName = 'OpenAI GPT-4o';
    this.modelId = 'gpt-4o-mini';
  }

  /** Lazily initialize the client so missing keys don't crash the server */
  _getClient() {
    if (!this.client) {
      if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'your-openai-api-key') {
        return null;
      }
      this.client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    }
    return this.client;
  }

  /** Check whether this adapter is usable */
  isAvailable() {
    return !!(process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY !== 'your-openai-api-key');
  }

  /**
   * Generate a response from OpenAI
   * @param {Array} messages – [{ role, content }]
   * @param {Object} options – { maxTokens, temperature }
   * @returns {{ content, tokens, latency, model }}
   */
  async generateResponse(messages, options = {}) {
    const client = this._getClient();
    if (!client) {
      throw new Error('OpenAI API key not configured');
    }

    const start = Date.now();

    const response = await client.chat.completions.create({
      model: options.model || this.modelId,
      messages: messages.map(m => ({ role: m.role, content: m.content })),
      max_tokens: options.maxTokens || 2048,
      temperature: options.temperature ?? 0.7
    });

    const latency = Date.now() - start;
    const choice = response.choices[0];

    return {
      content: choice.message.content,
      tokens: {
        prompt: response.usage?.prompt_tokens || 0,
        completion: response.usage?.completion_tokens || 0
      },
      latency,
      model: this.name,
      modelId: response.model
    };
  }
}

module.exports = new OpenAIAdapter();
