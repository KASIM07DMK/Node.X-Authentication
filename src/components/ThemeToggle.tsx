import { Moon, Sun, Sparkles } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import type { ThemeMode } from '../contexts/ThemeContext';

export default function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const { theme, setTheme } = useTheme();

  const themes: { id: ThemeMode; label: string; icon: React.ReactNode; color: string }[] = [
    { id: 'midnight', label: 'Midnight', icon: <Moon size={14} />, color: '#3b82f6' },
    { id: 'light', label: 'Minimal White', icon: <Sun size={14} />, color: '#f59e0b' },
    { id: 'cyber', label: 'Cyber Neon', icon: <Sparkles size={14} />, color: '#06b6d4' },
  ];

  if (compact) {
    const current = themes.find(t => t.id === theme) || themes[0];
    return (
      <button
        type="button"
        onClick={() => {
          const next = theme === 'midnight' ? 'light' : theme === 'light' ? 'cyber' : 'midnight';
          setTheme(next);
        }}
        title={`Current: ${current.label}. Click to switch theme.`}
        style={{
          background: 'var(--nodex-surface)',
          border: '1px solid var(--nodex-border)',
          borderRadius: 20,
          padding: '6px 12px',
          color: 'var(--nodex-text)',
          cursor: 'pointer',
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
          fontSize: 12,
          fontWeight: 600,
          transition: 'all 0.2s ease',
        }}
        onMouseEnter={e => (e.currentTarget.style.borderColor = 'var(--nodex-blue)')}
        onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--nodex-border)')}
      >
        <span style={{ color: current.color }}>{current.icon}</span>
        <span>{current.label}</span>
      </button>
    );
  }

  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        background: 'var(--nodex-surface)',
        border: '1px solid var(--nodex-border)',
        borderRadius: 24,
        padding: '3px',
        gap: '2px',
      }}
    >
      {themes.map(t => {
        const active = theme === t.id;
        return (
          <button
            key={t.id}
            type="button"
            onClick={() => setTheme(t.id)}
            title={t.label}
            style={{
              background: active ? 'var(--nodex-card)' : 'transparent',
              border: active ? '1px solid var(--nodex-border)' : '1px solid transparent',
              borderRadius: 20,
              padding: '5px 10px',
              color: active ? 'var(--nodex-text)' : 'var(--nodex-muted)',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              fontSize: 12,
              fontWeight: active ? 700 : 500,
              boxShadow: active ? '0 2px 8px rgba(0,0,0,0.15)' : 'none',
              transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            <span style={{ color: active ? t.color : 'inherit' }}>{t.icon}</span>
            <span className="hidden sm:inline">{t.label}</span>
          </button>
        );
      })}
    </div>
  );
}
