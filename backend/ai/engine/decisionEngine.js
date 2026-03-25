// ============================================================
// Decision Engine – Central AI orchestrator
// Routes queries through intent classification → model ranking
// → execution → response aggregation
// ============================================================
const { classifyIntent } = require('./intentClassifier');
const { rankModels } = require('./modelRanker');
const { aggregateResponses } = require('./responseAggregator');
const { getAdapter, getAvailableAdapters } = require('../adapters');
const NodeCache = require('node-cache');

// Simple response cache (TTL = 5 minutes)
const cache = new NodeCache({ stdTTL: 300, checkperiod: 60 });

class DecisionEngine {
  /**
   * Process a user query through the full AI pipeline
   * @param {Array} messages – conversation messages [{ role, content }]
   * @param {Object} options – { mode, model, prioritize }
   *   mode: 'single' | 'compare' | 'ensemble'
   *   model: specific model name or 'auto'
   *   prioritize: 'accuracy' | 'speed' | 'cost'
   * @returns {{ content, metadata }}
   */
  async process(messages, options = {}) {
    const { mode = 'single', model = 'auto', prioritize = 'accuracy' } = options;

    // 1. Get the latest user message
    const lastMessage = messages[messages.length - 1];
    if (!lastMessage || lastMessage.role !== 'user') {
      return { content: 'No user message found.', metadata: {} };
    }

    // 2. Check cache
    const cacheKey = `${mode}_${model}_${lastMessage.content.substring(0, 100)}`;
    const cached = cache.get(cacheKey);
    if (cached) {
      return { ...cached, metadata: { ...cached.metadata, cached: true } };
    }

    // 3. Classify intent
    const intentResult = classifyIntent(lastMessage.content);

    // 4. Determine which models to use
    let modelsToUse = [];

    if (model !== 'auto' && model !== 'all') {
      // User selected a specific model
      modelsToUse = [model];
    } else {
      // Auto-select based on ranking
      const ranked = rankModels(intentResult.intent, { prioritize });

      switch (mode) {
        case 'compare':
          // Use all available models
          modelsToUse = ranked.map(r => r.name);
          break;
        case 'ensemble':
          // Use top 2-3 models
          modelsToUse = ranked.slice(0, Math.min(3, ranked.length)).map(r => r.name);
          break;
        case 'single':
        default:
          // Use the top-ranked model, but pass the full ranked list for fallback execution
          modelsToUse = ranked.map(r => r.name);
          break;
      }
    }

    // 5. Fallback if no models available
    if (modelsToUse.length === 0) {
      return {
        content: this._generateFallbackResponse(lastMessage.content),
        metadata: {
          intent: intentResult,
          strategy: 'fallback',
          models: [],
          error: 'No AI models are configured. Please add API keys in Settings.'
        }
      };
    }

    // 6. Execute requests
    let responses;
    if (mode === 'compare' || mode === 'ensemble') {
      // Parallel execution
      responses = await this._executeParallel(messages, modelsToUse);
    } else {
      // Sequential with fallback
      responses = await this._executeWithFallback(messages, modelsToUse);
    }

    // 7. Aggregate
    const aggregateMode = mode === 'ensemble' ? 'ensemble' : 'best';
    const result = aggregateResponses(responses, aggregateMode);

    // Add intent info to metadata
    result.metadata = {
      ...result.metadata,
      intent: intentResult,
      mode,
      requestedModel: model
    };

    // If compare mode, return all individual responses
    if (mode === 'compare') {
      result.comparisons = responses.filter(r => r && r.content).map(r => ({
        model: r.model,
        modelId: r.modelId,
        content: r.content,
        tokens: r.tokens,
        latency: r.latency
      }));
    }

    // Cache the result
    cache.set(cacheKey, result);

    return result;
  }

  /**
   * Execute requests across multiple models in parallel
   */
  async _executeParallel(messages, modelNames) {
    const promises = modelNames.map(async (name) => {
      try {
        const adapter = getAdapter(name);
        if (!adapter.isAvailable()) return null;
        return await adapter.generateResponse(messages);
      } catch (error) {
        console.error(`❌ ${name} failed:`, error.message);
        return { model: name, content: null, error: error.message };
      }
    });

    return Promise.all(promises);
  }

  /**
   * Execute with sequential fallback – try the first model, fall back to others
   */
  async _executeWithFallback(messages, modelNames) {
    for (const name of modelNames) {
      try {
        const adapter = getAdapter(name);
        if (!adapter.isAvailable()) continue;
        const response = await adapter.generateResponse(messages);
        return [response];
      } catch (error) {
        console.error(`⚠️ ${name} failed, trying next:`, error.message);
        continue;
      }
    }

    // All failed
    return [];
  }

  /**
   * Generate a helpful fallback response when no AI models are available
   */
  _generateFallbackResponse(input) {
    return `I received your message: "${input.substring(0, 100)}${input.length > 100 ? '...' : ''}"\n\nHowever, no AI models are currently configured. To get started:\n\n1. Go to **Settings** in the sidebar\n2. Add your API keys (OpenAI, Gemini, or Claude)\n3. Come back and try again!\n\nThe platform will automatically route your query to the best available model.`;
  }
}

module.exports = new DecisionEngine();
