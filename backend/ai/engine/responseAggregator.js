// ============================================================
// Response Aggregator – Combines multi-model outputs
// ============================================================

/**
 * Aggregate responses from multiple models into a single coherent response
 * @param {Array} responses – [{ content, model, tokens, latency }]
 * @param {string} mode – 'best' | 'ensemble'
 * @returns {{ content, metadata }}
 */
function aggregateResponses(responses, mode = 'best') {
  if (!responses || responses.length === 0) {
    return { content: 'No responses were generated.', metadata: {} };
  }

  // Filter out failed responses
  const valid = responses.filter(r => r && r.content);
  if (valid.length === 0) {
    return { content: 'All models failed to generate a response.', metadata: {} };
  }

  if (mode === 'best' || valid.length === 1) {
    // Return the single best response (lowest latency for tie-breaking)
    const best = valid[0];
    return {
      content: best.content,
      metadata: {
        model: best.model,
        modelId: best.modelId,
        tokens: best.tokens,
        latency: best.latency,
        strategy: 'single_best'
      }
    };
  }

  // Ensemble mode: combine all responses with attribution
  const combined = valid.map((r, idx) => {
    return `### Response from ${r.model.toUpperCase()}\n\n${r.content}`;
  }).join('\n\n---\n\n');

  // Build a synthesis header
  const synthesis = `*The following is a combined response from ${valid.length} AI models (${valid.map(r => r.model).join(', ')}). Each model's response is shown below for comparison.*\n\n---\n\n${combined}`;

  // Aggregate token counts
  const totalTokens = valid.reduce((acc, r) => ({
    prompt: acc.prompt + (r.tokens?.prompt || 0),
    completion: acc.completion + (r.tokens?.completion || 0)
  }), { prompt: 0, completion: 0 });

  const avgLatency = Math.round(valid.reduce((sum, r) => sum + (r.latency || 0), 0) / valid.length);

  return {
    content: synthesis,
    metadata: {
      models: valid.map(r => r.model),
      tokens: totalTokens,
      latency: avgLatency,
      strategy: 'ensemble',
      responseCount: valid.length
    }
  };
}

module.exports = { aggregateResponses };
