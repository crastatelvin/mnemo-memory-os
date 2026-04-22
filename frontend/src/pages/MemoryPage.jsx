import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import MemoryConstellation from '../components/MemoryConstellation';
import MemoryCapture from '../components/MemoryCapture';
import MemoryDetail from '../components/MemoryDetail';
import MemoryChat from '../components/MemoryChat';
import MemoryStats from '../components/MemoryStats';
import ThemeCloud from '../components/ThemeCloud';
import LayerIndicator from '../components/LayerIndicator';
import AmbientAudio from '../components/AmbientAudio';
import useMemories from '../hooks/useMemories';

export default function MemoryPage() {
  const { memories, graphData, insights, activeLayer, setActiveLayer, loading, refresh } = useMemories();
  const [selectedMemory, setSelectedMemory] = useState(null);
  const [activeTab, setActiveTab] = useState('constellation');
  const [serendipity, setSerendipity] = useState(null);

  useEffect(() => {
     fetch('http://localhost:8000/memories/serendipity')
       .then(res => res.json())
       .then(data => { if(data.memory) setSerendipity(data); })
       .catch(err => console.error(err));
  }, []);

  const stats = insights?.stats || {};
  const patterns = insights?.patterns || {};

  return (
    <div style={{ minHeight: '100vh', position: 'relative', zIndex: 1 }}>
      <AmbientAudio stats={stats} />
      {/* Header */}
      <div style={{
        padding: '1.2rem 2rem', display: 'flex', justifyContent: 'space-between',
        alignItems: 'center', borderBottom: '1px solid var(--border)',
        background: 'transparent'
      }}>
        <div>
          <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)', letterSpacing: '4px', marginBottom: '0.2rem', fontWeight: '600' }}>
            AI PERSONAL MEMORY OS
          </div>
          <h1 className="serif" style={{ fontSize: '1.8rem', fontWeight: '700', color: 'var(--teal)', letterSpacing: '1px', textShadow: '0 2px 10px var(--teal-glow)' }}>
            MNEMO
          </h1>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', background: 'transparent', padding: '0.3rem', borderRadius: '8px', border: '1px solid var(--border)' }}>
          {['constellation', 'list', 'chat', 'themes'].map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)} style={{
              background: activeTab === tab ? 'rgba(255,255,255,0.1)' : 'transparent',
              border: 'none',
              color: activeTab === tab ? 'var(--teal)' : 'var(--text-faint)',
              padding: '0.4rem 0.8rem', borderRadius: '6px', cursor: 'pointer',
              fontSize: '0.65rem', fontFamily: 'JetBrains Mono', textTransform: 'uppercase',
              fontWeight: activeTab === tab ? '600' : '400', transition: 'all 0.2s ease'
            }}>
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div style={{ padding: '1.5rem 2rem', maxWidth: '1400px', margin: '0 auto' }}>
        {/* Stats */}
        <MemoryStats stats={stats} patterns={patterns} />

        {/* Memory Capture */}
        <MemoryCapture onMemoryAdded={refresh} />

        {/* Layer filter */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.2rem' }}>
          <LayerIndicator activeLayer={activeLayer} onChange={setActiveLayer} />
          <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: '500' }}>
            {memories.length} memories in constellation
          </span>
        </div>

        {/* Tab content */}
        {activeTab === 'constellation' && (
          <div style={{ position: 'relative', height: '600px', width: '100%' }}>
            {/* Constellation */}
            <div className="card" style={{ width: '100%', height: '100%', position: 'absolute', inset: 0, overflow: 'hidden', padding: 0 }}>
              {graphData?.nodes?.length > 0 ? (
                <MemoryConstellation
                  graphData={graphData}
                  onNodeClick={node => {
                    const mem = memories.find(m => m.id === node.id);
                    setSelectedMemory(mem || null);
                  }}
                  selectedId={selectedMemory?.id}
                  serendipityId={serendipity?.memory?.id}
                />
              ) : (
                <div style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  height: '100%', color: 'var(--text-faint)', fontSize: '1rem',
                  fontFamily: 'Cormorant Garamond, serif', fontStyle: 'italic', flexDirection: 'column', gap: '0.8rem'
                }}>
                  <div style={{ fontSize: '2.5rem', opacity: 0.3, color: 'var(--teal)' }}>✦</div>
                  Your memory constellation is empty.<br />Capture your first thought above.
                </div>
              )}
            </div>

            {/* Detail panel Slide-over */}
            <AnimatePresence>
              {selectedMemory && (
                <MemoryDetail
                  memory={selectedMemory}
                  onClose={() => setSelectedMemory(null)}
                  onUpdate={refresh}
                />
              )}
            </AnimatePresence>
          </div>
        )}

        {activeTab === 'list' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', maxHeight: '650px', overflowY: 'auto', paddingRight: '10px' }}>
            {memories.map(memory => (
              <motion.div
                key={memory.id}
                className="card"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                onClick={() => { setSelectedMemory(memory); setActiveTab('constellation'); }}
                style={{
                  cursor: 'pointer',
                  borderColor: memory.starred ? 'var(--rose-glow)' : 'var(--border)',
                  borderWidth: memory.starred ? '2px' : '1px'
                }}
                whileHover={{ y: -2 }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.6rem' }}>
                  <span style={{ fontSize: '0.6rem', fontWeight: '600', color: `var(--${memory.memory_type === 'working' ? 'teal' : memory.memory_type === 'episodic' ? 'amber' : 'violet'})`, letterSpacing: '1px' }}>
                    {memory.memory_type?.toUpperCase()}
                  </span>
                  {memory.starred && <span style={{ color: 'var(--rose)', fontSize: '0.8rem' }}>★</span>}
                </div>
                <p className="serif" style={{ fontSize: '1rem', color: 'var(--text)', lineHeight: 1.6, marginBottom: '0.6rem' }}>
                  {memory.content.slice(0, 120)}{memory.content.length > 120 ? '...' : ''}
                </p>
                <div style={{ fontSize: '0.65rem', color: 'var(--text-faint)', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  <span>{memory.created_at?.slice(0, 10)}</span>
                  <span>•</span>
                  <span style={{textTransform: 'capitalize'}}>{memory.emotion}</span>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {activeTab === 'chat' && <MemoryChat />}

        {activeTab === 'themes' && (
          <ThemeCloud themes={insights?.themes} insight={insights?.insight} />
        )}
      </div>

      {/* Footer */}
      <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-faint)', fontSize: '0.65rem' }}>
        MNEMO Memory OS • Premium Transparent Edition • AI-Powered Constellation
      </div>
    </div>
  );
}
