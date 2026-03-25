// ============================================================
// Settings Page – API keys, model preferences, user profile
// ============================================================
import { useState, useEffect } from 'react';
import API from '../api/client';
import { Settings as SettingsIcon, Key, Sliders, User, CheckCircle, XCircle } from 'lucide-react';

export default function Settings() {
  const [models, setModels] = useState([]);
  const [defaultModel, setDefaultModel] = useState('auto');
  const [defaultMode, setDefaultMode] = useState('single');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    loadModels();
  }, []);

  const loadModels = async () => {
    try {
      const res = await API.get('/models');
      setModels(res.data.models || []);
    } catch (err) {
      console.error('Failed to load models:', err);
    }
  };

  const handleSavePreferences = async () => {
    setSaving(true);
    setMessage('');
    try {
      await API.post('/models/select', { defaultModel, defaultMode });
      setMessage('Preferences saved successfully!');
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      setMessage('Failed to save preferences.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="settings-container">
      <div className="settings-header">
        <h2><SettingsIcon size={22} style={{ display: 'inline', marginRight: 8, verticalAlign: 'text-bottom' }} />Settings</h2>
        <p className="text-muted text-sm">Manage your API keys, model preferences, and profile.</p>
      </div>

      {message && (
        <div className="auth-error" style={{
          background: message.includes('success') ? 'rgba(34,197,94,0.1)' : undefined,
          borderColor: message.includes('success') ? 'rgba(34,197,94,0.2)' : undefined,
          color: message.includes('success') ? 'var(--success)' : undefined,
          marginBottom: 20
        }}>
          {message}
        </div>
      )}

      {/* API Keys Status */}
      <div className="settings-section">
        <h3><Key size={16} style={{ display: 'inline', marginRight: 6, verticalAlign: 'text-bottom' }} />API Keys Status</h3>
        <p className="text-muted text-sm" style={{ marginBottom: 16 }}>
          API keys are configured in the backend <code>.env</code> file for security. Below shows their connection status.
        </p>
        <div className="settings-row">
          {models.map((m) => (
            <div key={m.name} className="glass-card" style={{ padding: 16, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 2 }}>{m.displayName}</div>
                <div className="text-muted text-xs">{m.modelId}</div>
              </div>
              <div className="flex items-center gap-2">
                {m.available ? (
                  <span className="badge badge-green"><CheckCircle size={12} /> Connected</span>
                ) : (
                  <span className="badge badge-red"><XCircle size={12} /> Not Configured</span>
                )}
              </div>
            </div>
          ))}
          {models.length === 0 && (
            <p className="text-muted text-sm" style={{ padding: 16 }}>Loading model status...</p>
          )}
        </div>
      </div>

      {/* Model Preferences */}
      <div className="settings-section">
        <h3><Sliders size={16} style={{ display: 'inline', marginRight: 6, verticalAlign: 'text-bottom' }} />Model Preferences</h3>
        <div className="settings-row">
          <div className="settings-field">
            <label>Default Model</label>
            <select className="select" value={defaultModel} onChange={(e) => setDefaultModel(e.target.value)}>
              <option value="auto">Auto (AI selects best)</option>
              <option value="openai">OpenAI GPT-4o</option>
              <option value="gemini">Google Gemini</option>
              <option value="claude">Anthropic Claude</option>
            </select>
          </div>
          <div className="settings-field">
            <label>Default Mode</label>
            <select className="select" value={defaultMode} onChange={(e) => setDefaultMode(e.target.value)}>
              <option value="single">Single Model</option>
              <option value="compare">Compare All Models</option>
              <option value="ensemble">Ensemble (Combined)</option>
            </select>
          </div>
          <button className="btn btn-primary" onClick={handleSavePreferences} disabled={saving} style={{ alignSelf: 'flex-start', marginTop: 8 }}>
            {saving ? <div className="spinner" style={{ width: 14, height: 14, borderWidth: 2 }}></div> : 'Save Preferences'}
          </button>
        </div>
      </div>

      {/* Profile Info */}
      <div className="settings-section">
        <h3><User size={16} style={{ display: 'inline', marginRight: 6, verticalAlign: 'text-bottom' }} />API Configuration Guide</h3>
        <div className="glass-card" style={{ padding: 20 }}>
          <p className="text-sm" style={{ lineHeight: 1.8 }}>
            To configure API keys, edit the <code style={{ background: 'var(--bg-tertiary)', padding: '2px 6px', borderRadius: 4, color: 'var(--text-accent)' }}>backend/.env</code> file:
          </p>
          <pre style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', padding: 16, marginTop: 12, fontSize: 13, overflow: 'auto' }}>
{`OPENAI_API_KEY=sk-...
GEMINI_API_KEY=AI...
CLAUDE_API_KEY=sk-ant-...`}
          </pre>
          <p className="text-muted text-xs" style={{ marginTop: 10 }}>
            After updating keys, restart the backend server. Keys are never exposed to the frontend.
          </p>
        </div>
      </div>
    </div>
  );
}
