import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { addMemory, uploadImage } from '../services/api';

const MEMORY_TYPES = [
  { id: 'working', label: 'Working', color: 'var(--teal)' },
  { id: 'episodic', label: 'Episodic', color: 'var(--amber)' },
  { id: 'semantic', label: 'Semantic', color: 'var(--violet)' }
];

export default function MemoryCapture({ onMemoryAdded }) {
  const [content, setContent] = useState('');
  const [type, setType] = useState('working');
  const [loading, setLoading] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const fileInputRef = useRef(null);

  const toggleVoice = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return alert("Voice input is not supported in your browser.");
    
    if (isListening) return;
    
    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = true;
    
    recognition.onstart = () => setIsListening(true);
    recognition.onresult = (e) => {
      const text = Array.from(e.results).map(r => r[0].transcript).join('');
      setContent(text);
      setExpanded(true);
    };
    recognition.onend = () => setIsListening(false);
    recognition.start();
  };

  const handleImageSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
      setExpanded(true);
    }
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleCapture = async () => {
    if (!content.trim() || loading) return;
    setLoading(true);
    try {
      let image_url = '';
      if (imageFile) {
        const uploadRes = await uploadImage(imageFile);
        image_url = uploadRes.url;
      }
      const memory = await addMemory({ content: content.trim(), memory_type: type, image_url });
      setContent('');
      setExpanded(false);
      removeImage();
      if (onMemoryAdded) onMemoryAdded(memory);
    } catch (e) {
      console.error('Failed to capture memory:', e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card card-bright" style={{ marginBottom: '1.5rem' }}>
      <div style={{ fontSize: '0.65rem', color: 'var(--teal)', fontWeight: '600', letterSpacing: '2px', marginBottom: '1rem' }}>
        ✦ CAPTURE MEMORY
      </div>

      <div style={{ position: 'relative' }}>
        <textarea
          value={content}
          onChange={e => { setContent(e.target.value); setExpanded(e.target.value.length > 0); }}
          onKeyDown={e => {
              if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                  handleCapture();
              }
          }}
          placeholder="What's on your mind? Capture a thought, memory, or insight..."
          rows={expanded ? 4 : 2}
          style={{
            width: '100%', background: 'var(--bg-input)',
            border: '1px solid var(--border)', borderRadius: '8px',
            padding: '1rem', color: 'var(--text)',
            fontFamily: 'Cormorant Garamond, serif', fontSize: '1.1rem',
            resize: 'none', outline: 'none', lineHeight: 1.6,
            boxShadow: 'inset 0 2px 6px rgba(15,23,42,0.02)',
            transition: 'all 0.3s ease'
          }}
          onFocus={(e) => e.target.style.borderColor = 'var(--teal)'}
          onBlur={(e) => e.target.style.borderColor = 'var(--border)'}
        />
        <div style={{ position: 'absolute', bottom: '12px', right: '12px', display: 'flex', gap: '6px' }}>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageSelect}
            style={{ display: 'none' }}
          />
          <button onClick={() => fileInputRef.current?.click()} style={{
            background: imageFile ? 'var(--violet-glow)' : 'transparent',
            color: imageFile ? 'var(--violet)' : 'var(--text-faint)',
            border: 'none', borderRadius: '50%', width: '32px', height: '32px',
            cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '1.1rem', transition: 'all 0.3s'
          }} title="Attach photo">📷</button>
          <button onClick={toggleVoice} style={{
            background: isListening ? 'var(--rose-glow)' : 'transparent',
            color: isListening ? 'var(--rose)' : 'var(--text-faint)',
            border: 'none', borderRadius: '50%', width: '32px', height: '32px',
            cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '1.2rem', transition: 'all 0.3s',
            animation: isListening ? 'breathe 1s infinite' : 'none'
          }}>🎙</button>
        </div>
      </div>

      {/* Image preview */}
      {imagePreview && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          style={{ marginTop: '0.8rem', position: 'relative', display: 'inline-block' }}
        >
          <img src={imagePreview} alt="Preview" style={{
            maxHeight: '120px', borderRadius: '8px',
            border: '1px solid var(--border)', objectFit: 'cover'
          }} />
          <button onClick={removeImage} style={{
            position: 'absolute', top: '-6px', right: '-6px',
            background: 'var(--rose)', border: 'none', color: '#fff',
            width: '20px', height: '20px', borderRadius: '50%',
            cursor: 'pointer', fontSize: '0.65rem', display: 'flex',
            alignItems: 'center', justifyContent: 'center', fontWeight: 'bold'
          }}>✕</button>
        </motion.div>
      )}

      {expanded && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          style={{ marginTop: '0.8rem' }}
        >
          {/* Type selector */}
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginBottom: '0.5rem' }}>
            {MEMORY_TYPES.map(t => (
              <button key={t.id} onClick={() => setType(t.id)} style={{
                background: type === t.id ? t.color : 'transparent',
                border: `1px solid ${t.color}`,
                color: type === t.id ? '#fff' : t.color,
                padding: '0.35rem 0.8rem', borderRadius: '20px', cursor: 'pointer',
                fontSize: '0.7rem', fontFamily: 'JetBrains Mono', fontWeight: '500', transition: 'all 0.2s'
              }}>
                {t.label}
              </button>
            ))}
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={handleCapture}
              disabled={loading || !content.trim()}
              style={{
                marginLeft: 'auto',
                background: 'var(--teal)', border: 'none', color: '#fff',
                padding: '0.4rem 1.2rem', borderRadius: '6px', cursor: 'pointer',
                fontWeight: '700', fontFamily: 'JetBrains Mono', fontSize: '0.75rem',
                boxShadow: '0 4px 12px var(--teal-glow)',
                opacity: !content.trim() ? 0.5 : 1
              }}
            >
              {loading ? '◌ PROCESSING...' : '✦ CAPTURE (Ctrl+Enter)'}
            </motion.button>
          </div>
        </motion.div>
      )}
    </div>
  );
}
