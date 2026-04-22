import { motion } from 'framer-motion';

const THEME_COLORS = ['var(--teal)', 'var(--amber)', 'var(--violet)', 'var(--cyan)', 'var(--rose)'];

export default function ThemeCloud({ themes, insight }) {
  const maxCount = Math.max(...(themes || []).map(t => t.count), 1);

  return (
    <div className="card">
      <div style={{ fontSize: '0.65rem', color: 'var(--teal)', fontWeight: '600', letterSpacing: '2px', marginBottom: '1rem' }}>
        ◈ RECURRING THEMES
      </div>

      {/* Theme cloud */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', marginBottom: '1.5rem' }}>
        {(themes || []).map((theme, i) => {
          const size = 0.8 + (theme.count / maxCount) * 0.6;
          const color = THEME_COLORS[i % THEME_COLORS.length];
          return (
            <motion.span
              key={theme.theme}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.05 }}
              whileHover={{ scale: 1.05 }}
              style={{
                fontSize: `${size}rem`,
                color, padding: '0.4rem 0.8rem',
                background: 'var(--bg-input)',
                border: `1px solid ${color}40`,
                borderRadius: '999px', fontFamily: 'Cormorant Garamond, serif',
                fontStyle: 'italic', boxShadow: `0 4px 12px ${color}15`,
                cursor: 'default'
              }}
            >
              {theme.theme}
              <span style={{ fontSize: '0.6rem', marginLeft: '0.4rem', opacity: 0.7, fontFamily: 'JetBrains Mono', fontStyle: 'normal' }}>×{theme.count}</span>
            </motion.span>
          );
        })}
        {(!themes || themes.length === 0) && (
          <div style={{ color: 'var(--text-muted)', fontSize: '1rem', fontStyle: 'italic', fontFamily: 'Cormorant Garamond' }}>
            Add more memories to discover themes...
          </div>
        )}
      </div>

      {/* AI Insight */}
      {insight && (
        <div style={{
          padding: '1.2rem', background: 'var(--bg-input)',
          border: '1px solid var(--border-bright)', borderRadius: '8px',
          boxShadow: '0 4px 16px var(--teal-glow)'
        }}>
          <div style={{ fontSize: '0.6rem', color: 'var(--teal)', fontWeight: '600', letterSpacing: '2px', marginBottom: '0.6rem' }}>
            MNEMO REFLECTION
          </div>
          <p className="serif" style={{ fontSize: '1.1rem', color: 'var(--text)', lineHeight: 1.7, fontStyle: 'italic' }}>
            {insight}
          </p>
        </div>
      )}
    </div>
  );
}
