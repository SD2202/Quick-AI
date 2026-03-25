// ============================================================
// Response Card – Shows a single model's response (compare mode)
// ============================================================
import ReactMarkdown from 'react-markdown';

export default function ResponseCard({ response }) {
  const modelColors = {
    openai: '#10A37F',
    gemini: '#4285F4',
    claude: '#D97706'
  };

  const color = modelColors[response.model] || 'var(--purple-primary)';

  return (
    <div className="response-card" style={{ borderTopColor: color, borderTopWidth: 2 }}>
      <div className="response-card-header">
        <div className="response-card-model">
          <span style={{ width: 10, height: 10, borderRadius: '50%', background: color, display: 'inline-block' }}></span>
          {response.model?.toUpperCase()}
        </div>
        <span className="badge badge-purple">{response.modelId || response.model}</span>
      </div>
      <div className="response-card-body message-body">
        <ReactMarkdown>{response.content}</ReactMarkdown>
      </div>
      <div className="response-card-footer">
        <span>⚡ {response.latency || 0}ms</span>
        {response.tokens && (
          <span>🎯 {(response.tokens.prompt || 0) + (response.tokens.completion || 0)} tokens</span>
        )}
      </div>
    </div>
  );
}
