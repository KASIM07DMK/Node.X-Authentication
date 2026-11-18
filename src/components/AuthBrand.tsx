import NodeXLogo from './NodeXLogo';

export default function AuthBrand({ subtitle }: { subtitle?: string }) {
  return (
    <div style={{ textAlign: 'center', marginBottom: 32 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, marginBottom: 12 }}>
        <div className="animate-float">
          <NodeXLogo size={42} />
        </div>
        <span style={{
          fontSize: 28,
          fontWeight: 800,
          letterSpacing: '-0.03em',
          background: 'linear-gradient(135deg, #fff 0%, #94a3b8 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
        }}>
          Node<span style={{
            background: 'linear-gradient(135deg, #3b82f6 0%, #6366f1 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}>.X</span>
        </span>
      </div>
      {subtitle && (
        <p style={{ color: 'var(--nodex-muted)', fontSize: 14, margin: 0 }}>{subtitle}</p>
      )}
    </div>
  );
}
