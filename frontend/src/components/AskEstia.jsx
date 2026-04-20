import { useState, useRef, useEffect } from 'react';
import { chatWithEstia } from '../api';
import { Send, Bot, User, MessageSquare } from 'lucide-react';

export default function AskEstia() {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: 'Hello! I am Estia, your dedicated real estate AI. You can ask me about market conditions, affordability, or specific zip code trends. How can I assist you with your real estate decisions today?',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    const msg = input.trim();
    if (!msg || loading) return;

    setMessages((prev) => [...prev, { role: 'user', content: msg }]);
    setInput('');
    setLoading(true);

    try {
      const data = await chatWithEstia(msg);
      setMessages((prev) => [...prev, { role: 'assistant', content: data.response }]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: 'There was an issue communicating with the AI service. Please verify the backend is running.' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const quickQuestions = [
    'What defines an undervalued market?',
    'Should I buy a home now or wait given interest rates?',
    'How does property size correlate with price in Texas?',
    'Best cities for first-time buyers?',
  ];

  return (
    <div className="fade-in-up" style={{ height: '100%', display: 'flex', flexDirection: 'column', maxWidth: '900px', margin: '0 auto' }}>
      
      {/* Header */}
      <div style={{ padding: '32px 40px 16px', borderBottom: '1px solid var(--border-subtle)', flexShrink: 0 }}>
        <h1 style={{ fontSize: '28px', fontWeight: 800, display: 'flex', alignItems: 'center', gap: 12 }}>
          <MessageSquare color="var(--accent-primary)" />
          Ask Estia AI
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '15px', marginTop: 8 }}>
          Powered by Gemini 2.5 Flash, integrated with real-time mortgage APIs.
        </p>
      </div>

      {/* Chat Area */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '32px 40px', display: 'flex', flexDirection: 'column', gap: 24 }}>
        {messages.map((msg, i) => (
          <div
            key={i}
            className="fade-in-up"
            style={{
              display: 'flex',
              gap: 16,
              alignItems: 'flex-start',
              flexDirection: msg.role === 'user' ? 'row-reverse' : 'row',
            }}
          >
            <div style={{
              width: 36,
              height: 36,
              borderRadius: '50%',
              background: msg.role === 'user' ? 'var(--bg-secondary)' : 'rgba(16,185,129,0.1)',
              border: `1px solid ${msg.role === 'user' ? 'var(--border-subtle)' : 'var(--border-accent)'}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: msg.role === 'user' ? 'var(--text-primary)' : 'var(--accent-primary)',
              flexShrink: 0,
            }}>
              {msg.role === 'user' ? <User size={18} /> : <Bot size={18} />}
            </div>
            
            <div style={{
              maxWidth: '80%',
              padding: '16px 20px',
              background: msg.role === 'user' ? 'var(--bg-card)' : 'transparent',
              border: msg.role === 'user' ? '1px solid var(--border-subtle)' : 'none',
              borderRadius: msg.role === 'user' ? '16px 4px 16px 16px' : '0',
            }}>
              <div style={{
                fontSize: '15px',
                lineHeight: '1.6',
                color: 'var(--text-primary)',
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word',
              }}>
                {msg.content}
              </div>
            </div>
          </div>
        ))}

        {loading && (
          <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
            <div style={{
              width: 36, height: 36, borderRadius: '50%',
              background: 'rgba(16,185,129,0.1)', border: '1px solid var(--border-accent)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: 'var(--accent-primary)', flexShrink: 0,
            }}>
              <Bot size={18} />
            </div>
            <div style={{ padding: '8px 0', display: 'flex', alignItems: 'center', gap: 12 }}>
              <div className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} />
              <span style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>Processing intelligence...</span>
            </div>
          </div>
        )}

        {messages.length <= 1 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 16, paddingLeft: 52 }}>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Suggested Inquiries
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              {quickQuestions.map((q, i) => (
                <button
                  key={i}
                  onClick={() => { setInput(q); }}
                  style={{
                    background: 'var(--bg-card)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: '20px',
                    padding: '8px 16px',
                    color: 'var(--text-secondary)',
                    fontSize: '13px',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    fontFamily: 'Inter, sans-serif',
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.borderColor = 'var(--accent-primary)';
                    e.target.style.color = 'var(--text-primary)';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.borderColor = 'var(--border-subtle)';
                    e.target.style.color = 'var(--text-secondary)';
                  }}
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div style={{ padding: '24px 40px', borderTop: '1px solid var(--border-subtle)', background: 'var(--bg-primary)' }}>
        <div style={{ display: 'flex', gap: 12, position: 'relative' }}>
          <input
            className="input-field"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Query Estia about markets, trends, or predictions..."
            disabled={loading}
            style={{ flex: 1, padding: '16px 20px', fontSize: '15px', borderRadius: '30px', paddingRight: '60px' }}
          />
          <button
            onClick={handleSend}
            disabled={loading || !input.trim()}
            style={{
              position: 'absolute',
              right: 8,
              top: 8,
              bottom: 8,
              width: 40,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'var(--gradient-primary)',
              border: 'none',
              borderRadius: '50%',
              color: '#050505',
              cursor: loading || !input.trim() ? 'not-allowed' : 'pointer',
              opacity: loading || !input.trim() ? 0.3 : 1,
              transition: 'all 0.2s',
            }}
          >
            <Send size={18} />
          </button>
        </div>
      </div>
      
    </div>
  );
}
