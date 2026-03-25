// ============================================================
// Sidebar Component – Navigation & chat history
// ============================================================
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  MessageSquare, GitCompare, Clock, Settings,
  Plus, LogOut, Zap
} from 'lucide-react';

export default function Sidebar({ chats = [], activeChatId, onNewChat, onSelectChat }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const initials = user?.name
    ? user.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
    : '?';

  return (
    <aside className="sidebar">
      {/* Logo */}
      <div className="sidebar-header">
        <h2><Zap size={18} style={{ display: 'inline', marginRight: 6, verticalAlign: 'text-bottom' }} />Quick-AI</h2>
        <p>Multi-Model Intelligence</p>
      </div>

      {/* New Chat Button */}
      <div style={{ padding: '12px' }}>
        <button className="btn btn-primary w-full" onClick={onNewChat}>
          <Plus size={16} /> New Chat
        </button>
      </div>

      {/* Navigation */}
      <nav className="sidebar-nav">
        <NavLink to="/dashboard" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
          <MessageSquare size={18} /> Chat
        </NavLink>
        <NavLink to="/compare" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
          <GitCompare size={18} /> Compare Models
        </NavLink>
        <NavLink to="/history" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
          <Clock size={18} /> History
        </NavLink>
        <NavLink to="/settings" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
          <Settings size={18} /> Settings
        </NavLink>
      </nav>

      <div className="sidebar-divider" />

      {/* Recent Chats */}
      <div className="sidebar-section-title">Recent Chats</div>
      <div className="sidebar-chats">
        {chats.length === 0 ? (
          <p style={{ padding: '8px 14px', fontSize: 13, color: 'var(--text-muted)' }}>
            No conversations yet
          </p>
        ) : (
          chats.slice(0, 20).map((chat) => (
            <button
              key={chat._id}
              className={`sidebar-chat-item ${activeChatId === chat._id ? 'active' : ''}`}
              onClick={() => onSelectChat(chat._id)}
            >
              <MessageSquare size={14} />
              <span className="truncate">{chat.title}</span>
            </button>
          ))
        )}
      </div>

      {/* Footer – User */}
      <div className="sidebar-footer">
        <div className="sidebar-user">
          <div className="sidebar-avatar">{initials}</div>
          <div className="sidebar-user-info">
            <div className="sidebar-user-name">{user?.name || 'User'}</div>
            <div className="sidebar-user-email">{user?.email || ''}</div>
          </div>
          <button className="btn btn-ghost btn-icon" onClick={handleLogout} title="Logout">
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </aside>
  );
}
