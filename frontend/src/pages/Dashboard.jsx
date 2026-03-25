// ============================================================
// Dashboard Page – Main Chat Interface
// ============================================================
import { useState, useEffect, useRef } from 'react';
import API from '../api/client';
import ChatMessage from '../components/ChatMessage';
import ChatInput from '../components/ChatInput';
import ResponseCard from '../components/ResponseCard';
import { Zap, Sparkles, Code, BookOpen, BarChart3 } from 'lucide-react';

export default function Dashboard({ activeChatId, onChatCreated }) {
  const [messages, setMessages] = useState([]);
  const [chatId, setChatId] = useState(activeChatId);
  const [loading, setLoading] = useState(false);
  const [model, setModel] = useState('auto');
  const [mode, setMode] = useState('single');
  const [comparisons, setComparisons] = useState(null);
  const messagesEndRef = useRef(null);

  // Load chat when activeChatId changes
  useEffect(() => {
    if (activeChatId) {
      setChatId(activeChatId);
      loadChat(activeChatId);
    } else {
      setChatId(null);
      setMessages([]);
      setComparisons(null);
    }
  }, [activeChatId]);

  const loadChat = async (id) => {
    try {
      const res = await API.get(`/chat/${id}`);
      setMessages(res.data.chat.messages || []);
    } catch (err) {
      console.error('Failed to load chat:', err);
    }
  };

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSend = async (text) => {
    // Add user message optimistically
    const userMsg = { role: 'user', content: text, timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setLoading(true);
    setComparisons(null);

    try {
      const res = await API.post('/chat/send', {
        message: text,
        chatId,
        mode,
        model
      });

      const { chatId: newChatId, message: aiMessage, comparisons: cmp } = res.data;

      if (!chatId) {
        setChatId(newChatId);
        onChatCreated?.(newChatId);
      }

      setMessages(prev => [...prev, {
        role: 'assistant',
        content: aiMessage.content,
        model: aiMessage.model,
        latency: aiMessage.latency,
        tokens: aiMessage.tokens,
        timestamp: aiMessage.timestamp
      }]);

      if (cmp && cmp.length > 0) {
        setComparisons(cmp);
      }
    } catch (err) {
      const errorMsg = err.response?.data?.error || 'Failed to get response. Please try again.';
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: `⚠️ ${errorMsg}`,
        model: 'system',
        timestamp: new Date()
      }]);
    } finally {
      setLoading(false);
    }
  };

  const suggestions = [
    { icon: <Code size={16} />, text: 'Write a React hook for dark mode' },
    { icon: <BookOpen size={16} />, text: 'Explain quantum computing simply' },
    { icon: <Sparkles size={16} />, text: 'Write a short story about AI' },
    { icon: <BarChart3 size={16} />, text: 'Analyze pros & cons of microservices' }
  ];

  return (
    <div className="chat-container">
      {messages.length === 0 && !loading ? (
        /* Empty State */
        <div className="chat-empty">
          <div className="chat-empty-icon">
            <Zap size={32} />
          </div>
          <h3>How can I help you?</h3>
          <p>I can route your query to the best AI model — OpenAI, Gemini, or Claude — or compare them all.</p>
          <div className="chat-suggestions">
            {suggestions.map((s, i) => (
              <button key={i} className="chat-suggestion" onClick={() => handleSend(s.text)}>
                <span style={{ marginRight: 8 }}>{s.icon}</span>{s.text}
              </button>
            ))}
          </div>
        </div>
      ) : (
        /* Messages */
        <div className="chat-messages">
          {messages.map((msg, idx) => (
            <ChatMessage key={idx} message={msg} />
          ))}
          {loading && (
            <div className="message message-assistant animate-fade-in">
              <div className="message-avatar" style={{ background: 'linear-gradient(135deg, var(--purple-primary), var(--purple-dark))', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Zap size={16} />
              </div>
              <div className="message-content">
                <div className="message-header"><span className="message-sender">Quick-AI</span></div>
                <div className="typing-indicator">
                  <div className="typing-dot"></div>
                  <div className="typing-dot"></div>
                  <div className="typing-dot"></div>
                </div>
              </div>
            </div>
          )}
          {/* Compare mode results */}
          {comparisons && comparisons.length > 1 && (
            <div style={{ marginTop: 16 }}>
              <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 12, fontWeight: 600 }}>📊 Model Comparison</p>
              <div className="compare-results">
                {comparisons.map((r, i) => (
                  <ResponseCard key={i} response={r} />
                ))}
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      )}

      <ChatInput
        onSend={handleSend}
        loading={loading}
        model={model}
        onModelChange={setModel}
        mode={mode}
        onModeChange={setMode}
      />
    </div>
  );
}
