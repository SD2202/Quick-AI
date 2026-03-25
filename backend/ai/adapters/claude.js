// ============================================================
// Claude Adapter – Anthropic SDK
// ============================================================
const Anthropic = require('@anthropic-ai/sdk');

class ClaudeAdapter {
  constructor() {
    this.client = null;
    this.name = 'claude';
    this.displayName = 'Anthropic Claude';
    this.modelId = 'claude-3-5-sonnet-20241022';
  }

  _getClient() {
    if (!this.client) {
      if (!process.env.CLAUDE_API_KEY || process.env.CLAUDE_API_KEY === 'your-claude-api-key') {
        return null;
      }
      this.client = new Anthropic({ apiKey: process.env.CLAUDE_API_KEY });
    }
    return this.client;
  }

  isAvailable() {
    return !!(process.env.CLAUDE_API_KEY && process.env.CLAUDE_API_KEY !== 'your-claude-api-key');
  }

  /**
   * Generate a response from Claude
   * @param {Array} messages – [{ role, content }]
   * @param {Object} options
   * @returns {{ content, tokens, latency, model }}
   */
  async generateResponse(messages, options = {}) {
    const client = this._getClient();
    if (!client) {
      throw new Error('Claude API key not configured');
    }

    const start = Date.now();

    // Extract system message if present
    let systemMessage = '';
    const chatMessages = [];
    for (const msg of messages) {
      if (msg.role === 'system') {
        systemMessage = msg.content;
      } else {
        chatMessages.push({ role: msg.role, content: msg.content });
      }
    }

    // Ensure messages alternate between user and assistant
    const cleanMessages = [];
    for (const msg of chatMessages) {
      if (cleanMessages.length === 0 && msg.role !== 'user') continue;
      if (cleanMessages.length > 0 && cleanMessages[cleanMessages.length - 1].role === msg.role) continue;
      cleanMessages.push(msg);
    }

    // Ensure at least one user message
    if (cleanMessages.length === 0) {
      cleanMessages.push({ role: 'user', content: 'Hello' });
    }

    const requestBody = {
      model: options.model || this.modelId,
      max_tokens: options.maxTokens || 2048,
      messages: cleanMessages
    };

    if (systemMessage) {
      requestBody.system = systemMessage;
    }

    const response = await client.messages.create(requestBody);
    const latency = Date.now() - start;

    return {
      content: response.content[0].text,
      tokens: {
        prompt: response.usage?.input_tokens || 0,
        completion: response.usage?.output_tokens || 0
      },
      latency,
      model: this.name,
      modelId: response.model
    };
  }
}

module.exports = new ClaudeAdapter();
