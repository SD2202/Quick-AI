// ============================================================
// Dashboard Layout – Sidebar + main content with routing
// ============================================================
import { useState, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import API from '../api/client';

export default function DashboardLayout() {
  const [chats, setChats] = useState([]);
  const [activeChatId, setActiveChatId] = useState(null);
  const location = useLocation();

  // Load chat history for sidebar
  useEffect(() => {
    loadChats();
  }, []);

  const loadChats = async () => {
    try {
      const res = await API.get('/chat/history');
      setChats(res.data.chats || []);
    } catch (err) {
      console.error('Failed to load chats:', err);
    }
  };

  const handleNewChat = () => {
    setActiveChatId(null);
  };

  const handleSelectChat = (chatId) => {
    setActiveChatId(chatId);
  };

  const handleChatCreated = (chatId) => {
    setActiveChatId(chatId);
    loadChats(); // refresh sidebar
  };

  return (
    <div className="dashboard">
      <Sidebar
        chats={chats}
        activeChatId={activeChatId}
        onNewChat={handleNewChat}
        onSelectChat={handleSelectChat}
      />
      <main className="main-content">
        <Outlet context={{ activeChatId, onChatCreated: handleChatCreated, onSelectChat: handleSelectChat }} />
      </main>
    </div>
  );
}
