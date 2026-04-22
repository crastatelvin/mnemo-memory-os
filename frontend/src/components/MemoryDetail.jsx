import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { starMemory, deleteMemory, editMemory } from '../services/api';

const TYPE_COLORS = { working: 'var(--teal)', episodic: 'var(--amber)', semantic: 'var(--violet)' };
const EMOTION_ICONS = {
  happy: '☀', excited: '⚡', inspired: '✨', nostalgic: '🌙',
  reflective: '◎', concerned: '⚠', neutral: '○'
};

export default function MemoryDetail({ memory, onClose, onUpdate }) {
  if (!memory) return null;

  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(memory.content);
  const [saving, setSaving] = useState(false);

  const color = memory.starred ? 'var(--rose)' : TYPE_COLORS[memory.memory_type] || 'var(--teal)';

  const handleStar = async () => {
    await starMemory(memory.id, !memory.starred);
    if (onUpdate) onUpdate();
  };

  const handleDelete = async () => {
    if (window.confirm('Remove this memory from your constellation?')) {
      await deleteMemory(memory.id);
      onClose();
      if (onUpdate) onUpdate();
    }
  };

  const handleSaveEdit = async () => {
      if(!editContent.trim()) return;
      setSaving(true);
      try {
          await editMemory(memory.id, { content: editContent });
          setIsEditing(false);
          if (onUpdate) onUpdate();
      } catch (e) {
          console.error("Failed to edit memory:", e);
      } finally {
          setSaving(false);
      }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: '100%', filter: 'blur(10px)' }}
      animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
      exit={{ opacity: 0, x: '100%', filter: 'blur(10px)' }}
      transition={{ type: 'spring', damping: 25, stiffness: 200 }}
      className="card"
      style={{
        position: 'absolute', top: '10px', right: '10px', bottom: '10px', width: '360px',
        borderColor: color, borderWidth: memory.starred ? '2px' : '1px',
        overflowY: 'auto', zIndex: 100, backdropFilter: 'blur(20px)',
        background: 'rgba(0,0,0,0.5)',
        boxShadow: '-8px 0 32px rgba(0,0,0,0.5)'
      }}
    >
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <div style={{
              width: '12px', height: '12px', borderRadius: '50%',
              background: color, flexShrink: 0
            }} />
            <span style={{ fontSize: '0.65rem', color, letterSpacing: '2px', fontWeight: '600' }}>
              {memory.memory_type?.toUpperCase()} MEMORY
            </span>
          </div>
          <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center' }}>
            <button onClick={() => {setIsEditing(!isEditing); setEditContent(memory.content);}} style={{
              background: 'transparent', border: 'none',
              color: isEditing ? 'var(--teal)' : 'var(--text-faint)', cursor: 'pointer', fontSize: '1rem'
            }}>✎</button>
            <button onClick={handleStar} style={{
              background: 'transparent', border: 'none',
              color: memory.starred ? 'var(--rose)' : 'var(--text-faint)',
              cursor: 'pointer', fontSize: '1.2rem'
            }}>★</button>
            <button onClick={onClose} style={{
              background: 'var(--bg-input)', border: '1px solid var(--border)',
              color: 'var(--text-muted)', cursor: 'pointer', fontSize: '0.8rem',
              width: '24px', height: '24px', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}>✕</button>
          </div>
        </div>

        {/* Content */}
        {isEditing ? (
            <div style={{ marginBottom: '1rem' }}>
                <textarea
                    value={editContent}
                    onChange={e => setEditContent(e.target.value)}
                    rows={5}
                    style={{
                        width: '100%', background: 'var(--bg-input)',
                        border: `1px solid ${color}`, borderRadius: '6px',
                        padding: '0.8rem', color: 'var(--text)',
                        fontFamily: 'Cormorant Garamond, serif', fontSize: '1.1rem',
                        resize: 'none', outline: 'none', lineHeight: 1.6
                    }}
                />
                <div style={{display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '0.8rem'}}>
                    <button onClick={() => setIsEditing(false)} style={{
                        background: 'transparent', border: '1px solid var(--border)', color: 'var(--text-muted)',
                        padding: '0.4rem 0.8rem', borderRadius: '4px', cursor: 'pointer', fontSize: '0.7rem', fontWeight: '600'
                    }}>CANCEL</button>
                    <button onClick={handleSaveEdit} disabled={saving} style={{
                        background: color, border: 'none', color: '#fff', fontWeight: 'bold',
                        padding: '0.4rem 1rem', borderRadius: '4px', cursor: 'pointer', fontSize: '0.7rem',
                        boxShadow: `0 4px 12px ${color}40`
                    }}>{saving ? '...' : 'SAVE'}</button>
                </div>
            </div>
        ) : (
            <p className="serif" style={{
            fontSize: '1.15rem', lineHeight: 1.8, color: 'var(--text)',
            marginBottom: '1.2rem'
            }}>
            "{memory.content}"
            </p>
        )}

        {/* AI Summary */}
        {memory.ai_summary && (
          <div style={{
            padding: '0.8rem 1rem',
            background: 'var(--bg-input)', border: `1px solid ${color}40`,
            borderLeft: `4px solid ${color}`,
            borderRadius: '6px', marginBottom: '1.2rem',
            fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: 1.6,
            fontFamily: 'JetBrains Mono'
          }}>
            <span style={{color, fontWeight: 'bold', marginRight: '0.5rem'}}>✦ AI SUMMARY:</span>
            {memory.ai_summary}
          </div>
        )}

        {/* Metadata */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem', marginBottom: '1.2rem' }}>
          {[
            { label: 'EMOTION', value: `${EMOTION_ICONS[memory.emotion] || '○'} ${memory.emotion}` },
            { label: 'IMPORTANCE', value: '★'.repeat(memory.importance || 1) },
            { label: 'CONNECTIONS', value: memory.connections?.length || 0 },
            { label: 'DATE', value: memory.created_at?.slice(0, 10) || '—' }
          ].map(item => (
            <div key={item.label} style={{ background: 'var(--bg-input)', border: '1px solid var(--border)', padding: '0.6rem', borderRadius: '6px' }}>
              <div style={{ fontSize: '0.55rem', color: 'var(--text-faint)', letterSpacing: '1px', fontWeight: '600', marginBottom: '0.2rem' }}>{item.label}</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text)', fontWeight: '500', textTransform: 'capitalize' }}>{item.value}</div>
            </div>
          ))}
        </div>

        {/* Tags */}
        {memory.tags?.length > 0 && (
          <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginBottom: '1.2rem' }}>
            {memory.tags.map(tag => (
              <span key={tag} style={{
                fontSize: '0.65rem', padding: '0.2rem 0.6rem',
                background: 'var(--bg-input)', border: `1px solid ${color}40`,
                borderRadius: '20px', color: 'var(--text-muted)', fontWeight: '500'
              }}>#{tag}</span>
            ))}
          </div>
        )}

        {/* Actions */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem' }}>
          <button onClick={() => {
              const id2 = prompt("Enter the ID of the memory you want to fuse this with:");
              if (id2 && !isNaN(id2)) {
                 fetch('http://localhost:8000/memories/fuse', {
                   method: 'POST', headers: {'Content-Type': 'application/json'},
                   body: JSON.stringify({ id1: memory.id, id2: parseInt(id2) })
                 }).then(() => { if (onUpdate) onUpdate(); });
              }
          }} style={{
            background: 'var(--violet-glow)', border: '1px solid var(--violet)',
            color: '#fff', padding: '0.5rem 0.8rem',
            borderRadius: '6px', cursor: 'pointer', fontSize: '0.65rem', fontWeight: '600',
            fontFamily: 'JetBrains Mono', transition: 'all 0.2s'
          }}>
            Fuse (ID)
          </button>

          <button onClick={handleDelete} style={{
            background: 'var(--bg-hover)', border: '1px dashed var(--rose)',
            color: 'var(--rose)', padding: '0.5rem 0.8rem',
            borderRadius: '6px', cursor: 'pointer', fontSize: '0.65rem', fontWeight: '600',
            fontFamily: 'JetBrains Mono', transition: 'all 0.2s',
            opacity: 0.8
          }} onMouseOver={e => e.target.style.opacity = 1} onMouseOut={e => e.target.style.opacity = 0.8}>
            Delete
          </button>
        </div>
    </motion.div>
  );
}
