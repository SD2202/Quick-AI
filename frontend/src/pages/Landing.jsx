// ============================================================
// Landing Page – Hero, features, CTA
// ============================================================
import { Link } from 'react-router-dom';
import { Zap, Brain, Shield, GitCompare, Gauge, Database } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Landing() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="landing">
      {/* Navigation */}
      <nav className="landing-nav">
        <div className="landing-nav-logo">
          <Zap size={20} style={{ display: 'inline', marginRight: 6, verticalAlign: 'text-bottom' }} />
          Quick-AI
        </div>
        <div className="landing-nav-links">
          {isAuthenticated ? (
            <Link to="/dashboard" className="btn btn-primary">Go to Dashboard</Link>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost">Log In</Link>
              <Link to="/signup" className="btn btn-primary">Get Started</Link>
            </>
          )}
        </div>
      </nav>

      {/* Hero */}
      <section className="landing-hero">
        <h1>Unified Multi-Model AI Intelligence</h1>
        <p>
          Route queries across OpenAI, Gemini & Claude with intelligent model selection,
          context-aware conversations, and real‑time comparison.
        </p>
        <div className="landing-hero-buttons">
          <Link to={isAuthenticated ? '/dashboard' : '/signup'} className="btn btn-primary" style={{ padding: '14px 32px', fontSize: 16 }}>
            Start for Free
          </Link>
          <Link to={isAuthenticated ? '/compare' : '/signup'} className="btn btn-secondary" style={{ padding: '14px 32px', fontSize: 16 }}>
            Compare Models
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className="landing-features">
        <h2>Powerful AI Orchestration</h2>
        <div className="landing-features-grid">
          <div className="feature-card">
            <div className="feature-card-icon"><Brain size={24} /></div>
            <h3>Intelligent Routing</h3>
            <p>Our decision engine classifies intent and selects the best model for every query — coding, writing, analysis, or reasoning.</p>
          </div>
          <div className="feature-card">
            <div className="feature-card-icon"><GitCompare size={24} /></div>
            <h3>Multi-Model Comparison</h3>
            <p>Compare responses from OpenAI, Gemini, and Claude side by side. See latency, tokens, and quality at a glance.</p>
          </div>
          <div className="feature-card">
            <div className="feature-card-icon"><Zap size={24} /></div>
            <h3>Ensemble Mode</h3>
            <p>Combine outputs from multiple AI models into a single comprehensive response for the best of all worlds.</p>
          </div>
          <div className="feature-card">
            <div className="feature-card-icon"><Database size={24} /></div>
            <h3>Context & Memory</h3>
            <p>Full conversation history stored in MongoDB. The AI remembers your context across sessions for better responses.</p>
          </div>
          <div className="feature-card">
            <div className="feature-card-icon"><Gauge size={24} /></div>
            <h3>Cost Optimization</h3>
            <p>Track token usage and costs per model. Optimize spending with automated model selection based on budget priority.</p>
          </div>
          <div className="feature-card">
            <div className="feature-card-icon"><Shield size={24} /></div>
            <h3>Secure by Design</h3>
            <p>JWT authentication, encrypted API keys, rate limiting, and input validation. Your data stays safe.</p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <p>&copy; 2024 Quick-AI Platform. Built with MERN Stack.</p>
      </footer>
    </div>
  );
}
