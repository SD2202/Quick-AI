// ============================================================
// Compare Page – Send one prompt to all models, see side-by-side
// ============================================================
import { useState } from 'react';
import API from '../api/client';
import ResponseCard from '../components/ResponseCard';
import { Send, GitCompare } from 'lucide-react';

export default function Compare() {
  const [prompt, setPrompt] = useState('');
  const [responses, setResponses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleCompare = async () => {
    if (!prompt.trim()) return;
    setLoading(true);
    setError('');
    setResponses([]);

    try {
      const res = await API.post('/ai/route', {
        message: prompt,
        mode: 'compare',
        model: 'all'
      });

      if (res.data.comparisons && res.data.comparisons.length > 0) {
        setResponses(res.data.comparisons);
      } else if (res.data.content) {
        // Fallback: only one response
        setResponses([{
          model: res.data.metadata?.model || 'ai',
          content: res.data.content,
          latency: res.data.metadata?.latency || 0,
          tokens: res.data.metadata?.tokens || {}
        }]);
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Comparison failed. Make sure at least one API key is configured.');
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleCompare();
    }
  };

  return (
    <div className="compare-container">
      <div className="compare-header">
        <h2><GitCompare size={22} style={{ display: 'inline', marginRight: 8, verticalAlign: 'text-bottom' }} />Model Comparison</h2>
        <p>Send a prompt to all configured AI models and compare their responses side by side.</p>
      </div>

      {/* Input */}
      <div className="compare-input-section">
        <div className="chat-input-wrapper">
          <textarea
            rows={2}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Enter a prompt to compare across all models..."
            disabled={loading}
            style={{ flex: 1, background: 'none', border: 'none', outline: 'none', color: 'var(--text-primary)', fontFamily: 'var(--font-family)', fontSize: 14, resize: 'none' }}
          />
          <button
            className="chat-send-btn"
            onClick={handleCompare}
            disabled={!prompt.trim() || loading}
          >
            {loading ? <div className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }}></div> : <Send size={16} />}
          </button>
        </div>
      </div>

      {error && <div className="auth-error" style={{ marginBottom: 20 }}>{error}</div>}

      {/* Loading state */}
      {loading && (
        <div className="text-center" style={{ padding: 60 }}>
          <div className="spinner" style={{ width: 32, height: 32, margin: '0 auto 16px' }}></div>
          <p className="text-muted">Querying all models in parallel...</p>
        </div>
      )}

      {/* Results */}
      {responses.length > 0 && (
        <div className="compare-results">
          {responses.map((r, i) => (
            <ResponseCard key={i} response={r} />
          ))}
        </div>
      )}

      {/* Empty state */}
      {!loading && responses.length === 0 && !error && (
        <div className="text-center" style={{ padding: 60, color: 'var(--text-muted)' }}>
          <GitCompare size={48} style={{ margin: '0 auto 16px', opacity: 0.3 }} />
          <p>Enter a prompt above to compare responses from OpenAI, Gemini, and Claude.</p>
        </div>
      )}
    </div>
  );
}
