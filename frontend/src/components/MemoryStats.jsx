import { motion } from 'framer-motion';

export default function MemoryStats({ stats, patterns }) {
  const items = [
    { label: 'TOTAL', value: stats?.total || 0, color: 'var(--teal)' },
    { label: 'WORKING', value: stats?.by_type?.working || 0, color: 'var(--teal)' },
    { label: 'EPISODIC', value: stats?.by_type?.episodic || 0, color: 'var(--amber)' },
    { label: 'SEMANTIC', value: stats?.by_type?.semantic || 0, color: 'var(--violet)' },
    { label: 'STARRED', value: stats?.starred || 0, color: 'var(--rose)' },
    { label: 'ACTIVE DAYS', value: patterns?.active_days || 0, color: 'var(--cyan)' }
  ];

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6,1fr)', gap: '1rem', marginBottom: '1.5rem' }}>
      {items.map((item, i) => (
        <motion.div
          key={item.label}
          className="card"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.05 }}
          style={{ textAlign: 'center', padding: '1rem', borderColor: item.color, borderWidth: '1px' }}
        >
          <motion.div
            key={item.value}
            initial={{ scale: 1.2, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            style={{ fontSize: '1.8rem', fontWeight: '800', color: item.color, lineHeight: 1, textShadow: `0 2px 8px ${item.color}30` }}
          >
            {item.value}
          </motion.div>
          <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)', fontWeight: '600', letterSpacing: '1px', marginTop: '0.4rem' }}>
            {item.label}
          </div>
        </motion.div>
      ))}
    </div>
  );
}
