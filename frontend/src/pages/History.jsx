// ============================================================
// History Page – Past conversations list
// ============================================================
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/client';
import { Clock, MessageSquare, Trash2 } from 'lucide-react';

export default function History({ onSelectChat }) {
  const [chats, setChats] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      const res = await API.get('/chat/history');
      setChats(res.data.chats || []);
    } catch (err) {
      console.error('Failed to load history:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (e, chatId) => {
    e.stopPropagation();
    if (!confirm('Delete this conversation?')) return;
    try {
      await API.delete(`/chat/${chatId}`);
      setChats(prev => prev.filter(c => c._id !== chatId));
    } catch (err) {
      console.error('Failed to delete:', err);
    }
  };

  const handleClick = (chatId) => {
    onSelectChat?.(chatId);
    navigate('/dashboard');
  };

  const formatDate = (date) => {
    const d = new Date(date);
    const now = new Date();
    const diff = now - d;
    if (diff < 60000) return 'Just now';
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
    return d.toLocaleDateString();
  };

  if (loading) {
    return (
      <div className="history-container text-center" style={{ padding: 60 }}>
        <div className="spinner" style={{ width: 32, height: 32, margin: '0 auto' }}></div>
      </div>
    );
  }

  return (
    <div className="history-container">
      <div className="history-header">
        <h2><Clock size={22} style={{ display: 'inline', marginRight: 8, verticalAlign: 'text-bottom' }} />Chat History</h2>
        <p className="text-muted text-sm">{chats.length} conversation{chats.length !== 1 ? 's' : ''}</p>
      </div>

      {chats.length === 0 ? (
        <div className="text-center" style={{ padding: 60, color: 'var(--text-muted)' }}>
          <MessageSquare size={48} style={{ margin: '0 auto 16px', opacity: 0.3 }} />
          <p>No conversations yet. Start chatting on the Dashboard!</p>
        </div>
      ) : (
        <div className="history-list">
          {chats.map((chat) => (
            <div key={chat._id} className="history-item" onClick={() => handleClick(chat._id)}>
              <div className="history-item-info">
                <div className="history-item-title">{chat.title}</div>
                <div className="history-item-meta">
                  <span>{formatDate(chat.updatedAt)}</span>
                  <span>{chat.mode || 'single'} mode</span>
                  {chat.totalTokens > 0 && <span>{chat.totalTokens} tokens</span>}
                </div>
              </div>
              <button
                className="btn btn-ghost btn-icon"
                onClick={(e) => handleDelete(e, chat._id)}
                title="Delete chat"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
