// ============================================================
// Adapter Registry – unified access to all AI model adapters
// ============================================================
const openai = require('./openai');
const gemini = require('./gemini');
const claude = require('./claude');

const adapters = { openai, gemini, claude };

/**
 * Get a specific adapter by name
 * @param {string} name – 'openai' | 'gemini' | 'claude'
 */
function getAdapter(name) {
  const adapter = adapters[name];
  if (!adapter) throw new Error(`Unknown adapter: ${name}`);
  return adapter;
}

/**
 * Get all available (configured) adapters
 */
function getAvailableAdapters() {
  return Object.values(adapters).filter(a => a.isAvailable());
}

/**
 * Get status of all adapters
 */
function getAdaptersStatus() {
  return Object.values(adapters).map(a => ({
    name: a.name,
    displayName: a.displayName,
    modelId: a.modelId,
    available: a.isAvailable()
  }));
}

module.exports = { adapters, getAdapter, getAvailableAdapters, getAdaptersStatus };
