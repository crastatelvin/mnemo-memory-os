export default function LayerIndicator({ activeLayer, onChange }) {
  const layers = [
    { id: null, label: 'ALL', color: 'var(--teal)' },
    { id: 'working', label: 'WORKING', color: 'var(--teal)' },
    { id: 'episodic', label: 'EPISODIC', color: 'var(--amber)' },
    { id: 'semantic', label: 'SEMANTIC', color: 'var(--violet)' }
  ];

  return (
    <div style={{ display: 'flex', gap: '0.5rem' }}>
      {layers.map(layer => (
        <button
          key={layer.id || 'all'}
          onClick={() => onChange(layer.id)}
          style={{
            background: activeLayer === layer.id ? layer.color : 'var(--bg-input)',
            border: `1px solid ${activeLayer === layer.id ? layer.color : 'var(--border)'}`,
            color: activeLayer === layer.id ? '#fff' : 'var(--text-muted)',
            padding: '0.4rem 0.8rem', borderRadius: '6px', cursor: 'pointer',
            fontSize: '0.65rem', fontFamily: 'JetBrains Mono', letterSpacing: '1px',
            fontWeight: activeLayer === layer.id ? '700' : '500',
            transition: 'all 0.2s ease',
            boxShadow: activeLayer === layer.id ? `0 4px 12px ${layer.color}40` : 'none'
          }}
        >
          {layer.label}
        </button>
      ))}
    </div>
  );
}
