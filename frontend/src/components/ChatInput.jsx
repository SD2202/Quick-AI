// ============================================================
// Chat Input – Text area with model selector & send button
// ============================================================
import { useState, useRef, useEffect } from 'react';
import { Send } from 'lucide-react';

export default function ChatInput({ onSend, loading, model, onModelChange, mode, onModeChange }) {
  const [text, setText] = useState('');
  const textareaRef = useRef(null);

  // Auto-resize textarea
  useEffect(() => {
    const ta = textareaRef.current;
    if (ta) {
      ta.style.height = 'auto';
      ta.style.height = Math.min(ta.scrollHeight, 120) + 'px';
    }
  }, [text]);

  const handleSubmit = () => {
    if (!text.trim() || loading) return;
    onSend(text.trim());
    setText('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="chat-input-container">
      <div className="chat-input-wrapper">
        <textarea
          ref={textareaRef}
          rows={1}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type your message..."
          disabled={loading}
        />
        <button
          className="chat-send-btn"
          onClick={handleSubmit}
          disabled={!text.trim() || loading}
          title="Send message"
        >
          {loading ? <div className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }}></div> : <Send size={16} />}
        </button>
      </div>
      <div className="chat-input-controls">
        <div className="flex gap-2 items-center">
          <select className="select" value={model} onChange={(e) => onModelChange(e.target.value)} style={{ width: 'auto', fontSize: 12, padding: '4px 28px 4px 10px' }}>
            <option value="auto">🤖 Auto Select</option>
            <option value="openai">OpenAI GPT-4o</option>
            <option value="gemini">Google Gemini</option>
            <option value="claude">Anthropic Claude</option>
          </select>
          <select className="select" value={mode} onChange={(e) => onModeChange(e.target.value)} style={{ width: 'auto', fontSize: 12, padding: '4px 28px 4px 10px' }}>
            <option value="single">Single Model</option>
            <option value="compare">Compare All</option>
            <option value="ensemble">Ensemble</option>
          </select>
        </div>
        <span className="text-xs text-muted">Shift+Enter for new line</span>
      </div>
    </div>
  );
}
