import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { askQuestion } from '../services/api';

const EXAMPLE_QUESTIONS = [
  "What have I been thinking about most this week?",
  "What are my recurring themes and patterns?",
  "Connect my recent thoughts and find common threads",
  "What inspires me the most based on my memories?"
];

export default function MemoryChat() {
  const [messages, setMessages] = useState([
    { role: 'mnemo', text: 'I have access to your entire memory constellation. Ask me anything about your thoughts, patterns, or connections.' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const send = async (q = null) => {
    const question = q || input.trim();
    if (!question || loading) return;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: question }]);
    setLoading(true);
    try {
      const res = await askQuestion(question);
      setMessages(prev => [...prev, { role: 'mnemo', text: res.answer }]);
    } catch (e) {
      setMessages(prev => [...prev, { role: 'mnemo', text: 'Unable to recall at this moment.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', height: '600px' }}>
      <div style={{ fontSize: '0.65rem', color: 'var(--teal)', fontWeight: '600', letterSpacing: '2px', marginBottom: '1rem' }}>
        ◎ MNEMO — MEMORY INTELLIGENCE
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.8rem', marginBottom: '1rem', paddingRight: '10px' }}>
        {messages.map((msg, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            style={{ alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start', maxWidth: '85%' }}
          >
            {msg.role === 'mnemo' && (
              <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)', fontWeight: '600', letterSpacing: '1px', marginBottom: '0.3rem' }}>
                MNEMO
              </div>
            )}
            <div style={{
              padding: '0.8rem 1rem',
              background: msg.role === 'user' ? 'var(--teal)' : 'var(--bg-input)',
              border: `1px solid ${msg.role === 'user' ? 'transparent' : 'var(--border)'}`,
              borderRadius: msg.role === 'user' ? '12px 12px 0 12px' : '12px 12px 12px 0',
              fontSize: '0.95rem', lineHeight: 1.6,
              boxShadow: msg.role === 'user' ? '0 4px 12px var(--teal-glow)' : '0 2px 8px rgba(15,23,42,0.03)',
              fontFamily: msg.role === 'mnemo' ? 'Cormorant Garamond, serif' : 'JetBrains Mono',
              color: msg.role === 'user' ? '#fff' : 'var(--text)',
            }}>
              {msg.text}
            </div>
          </motion.div>
        ))}
        {loading && (
          <div style={{ alignSelf: 'flex-start', color: 'var(--text-muted)', fontSize: '0.8rem', padding: '0.5rem', fontStyle: 'italic' }}>
            <motion.span animate={{ opacity: [1, 0.4, 1] }} transition={{ duration: 1.5, repeat: Infinity }}>
              Searching constellation...
            </motion.span>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Example questions */}
      {messages.length === 1 && (
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.8rem' }}>
          {EXAMPLE_QUESTIONS.map((q, i) => (
            <button key={i} onClick={() => send(q)} style={{
              background: 'var(--bg-input)', border: '1px solid var(--border)',
              color: 'var(--text-muted)', padding: '0.4rem 0.6rem',
              borderRadius: '6px', cursor: 'pointer', fontSize: '0.7rem', fontFamily: 'JetBrains Mono',
              transition: 'all 0.2s', fontWeight: '500'
            }} onMouseOver={e => {e.target.style.borderColor='var(--teal)'; e.target.style.color='var(--teal)'}} onMouseOut={e => {e.target.style.borderColor='var(--border)'; e.target.style.color='var(--text-muted)'}}>
              {q.slice(0, 35)}...
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <div style={{ display: 'flex', gap: '0.5rem' }}>
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && send()}
          placeholder="Ask about your memories..."
          disabled={loading}
          style={{
            flex: 1, background: 'var(--bg-input)',
            border: '1px solid var(--border)', borderRadius: '8px',
            padding: '0.8rem 1rem', color: 'var(--text)',
            fontFamily: 'JetBrains Mono', fontSize: '0.85rem', outline: 'none',
            boxShadow: 'inset 0 2px 4px rgba(15,23,42,0.02)'
          }}
          onFocus={e => e.target.style.borderColor = 'var(--teal)'}
          onBlur={e => e.target.style.borderColor = 'var(--border)'}
        />
        <button onClick={() => send()} disabled={loading || !input.trim()} style={{
          background: 'var(--teal)', border: 'none', color: '#fff',
          padding: '0.8rem 1.2rem', borderRadius: '8px', cursor: 'pointer',
          fontWeight: '700', fontFamily: 'JetBrains Mono', fontSize: '0.8rem',
          boxShadow: '0 4px 12px var(--teal-glow)',
          opacity: !input.trim() ? 0.5 : 1
        }}>
          {loading ? '◌' : 'ASK'}
        </button>
      </div>
    </div>
  );
}
