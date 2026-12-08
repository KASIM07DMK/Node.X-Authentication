import { useState } from 'react';
import { UserPlus, ArrowLeft, ShieldCheck, Flame } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import AuthBrand from './AuthBrand';
import { TextInput } from './FormElements';
import ThemeToggle from './ThemeToggle';

function validate(data: {
  fullName: string; email: string; username: string; password: string; confirmPassword: string;
}) {
  const errors: Partial<typeof data & { general: string }> = {};
  if (!data.fullName.trim()) errors.fullName = 'Full name is required.';
  else if (data.fullName.trim().length < 2) errors.fullName = 'Name must be at least 2 characters.';

  if (!data.email.trim()) errors.email = 'Email is required.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) errors.email = 'Please enter a valid email address.';

  if (!data.username.trim()) errors.username = 'Username is required.';
  else if (data.username.trim().length < 3) errors.username = 'Username must be at least 3 characters.';
  else if (!/^[a-zA-Z0-9_]+$/.test(data.username)) errors.username = 'Username can only contain letters, numbers, and underscores.';

  if (!data.password) errors.password = 'Password is required.';
  else if (data.password.length < 8) errors.password = 'Password must be at least 8 characters.';

  if (!data.confirmPassword) errors.confirmPassword = 'Please confirm your password.';
  else if (data.password !== data.confirmPassword) errors.confirmPassword = 'Passwords do not match.';

  return errors;
}

export default function RegisterPage() {
  const { register, navigate, authMode, setAuthMode, addNotification } = useAuth();
  const [form, setForm] = useState({
    fullName: '', email: '', username: '', password: '', confirmPassword: '',
  });
  const [errors, setErrors] = useState<Partial<typeof form & { general: string }>>({});
  const [isLoading, setIsLoading] = useState(false);

  const setField = (key: keyof typeof form) => (value: string) => {
    setForm(f => ({ ...f, [key]: value }));
    setErrors(e => ({ ...e, [key]: undefined }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validate(form);
    if (Object.keys(validationErrors).length) { setErrors(validationErrors); return; }
    setErrors({});
    setIsLoading(true);
    try {
      await register(form);
    } catch (err: unknown) {
      setErrors({ general: (err as Error).message });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="auth-bg">
      {/* Top right theme switcher */}
      <div style={{ position: 'absolute', top: 20, right: 20, zIndex: 20 }}>
        <ThemeToggle compact />
      </div>

      <div className="auth-card" style={{ maxWidth: 460 }}>
        {/* Architecture Engine Toggle */}
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 16 }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            background: 'var(--nodex-surface)',
            border: '1px solid var(--nodex-border)',
            borderRadius: 20,
            padding: '2px',
          }}>
            <button
              type="button"
              onClick={() => {
                setAuthMode('local');
                addNotification('info', 'Active engine: Local WebCrypto');
              }}
              style={{
                background: authMode === 'local' ? 'var(--nodex-blue)' : 'transparent',
                border: 'none',
                borderRadius: 16,
                padding: '4px 10px',
                color: authMode === 'local' ? '#fff' : 'var(--nodex-muted)',
                fontSize: 11,
                fontWeight: 600,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                transition: 'all 0.2s',
              }}
            >
              <ShieldCheck size={12} /> Local WebCrypto
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMode('firebase');
                addNotification('success', 'Active engine: Firebase Cloud');
              }}
              style={{
                background: authMode === 'firebase' ? 'linear-gradient(135deg, #f59e0b, #d97706)' : 'transparent',
                border: 'none',
                borderRadius: 16,
                padding: '4px 10px',
                color: authMode === 'firebase' ? '#fff' : 'var(--nodex-muted)',
                fontSize: 11,
                fontWeight: 600,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                transition: 'all 0.2s',
              }}
            >
              <Flame size={12} /> Firebase Cloud
            </button>
          </div>
        </div>

        <AuthBrand subtitle="Your digital world starts here." />

        {errors.general && (
          <div style={{
            background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)',
            borderRadius: 10, padding: '12px 14px', marginBottom: 20,
            color: '#f87171', fontSize: 14, display: 'flex', alignItems: 'center', gap: 8,
          }}>
            <span>⚠</span> {errors.general}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          {/* Full Name */}
          <div style={{ marginBottom: 6 }}>
            <label style={{ fontSize: 13, fontWeight: 500, color: 'var(--nodex-muted)', display: 'block', marginBottom: 6 }}>Full Name</label>
            <TextInput type="text" placeholder="Jane Doe" value={form.fullName} onChange={setField('fullName')} error={errors.fullName} icon="user" autoComplete="name" disabled={isLoading} />
          </div>

          {/* Email */}
          <div style={{ marginBottom: 6 }}>
            <label style={{ fontSize: 13, fontWeight: 500, color: 'var(--nodex-muted)', display: 'block', marginBottom: 6 }}>Email Address</label>
            <TextInput type="email" placeholder="you@example.com" value={form.email} onChange={setField('email')} error={errors.email} icon="mail" autoComplete="email" disabled={isLoading} />
          </div>

          {/* Username */}
          <div style={{ marginBottom: 6 }}>
            <label style={{ fontSize: 13, fontWeight: 500, color: 'var(--nodex-muted)', display: 'block', marginBottom: 6 }}>Username</label>
            <TextInput type="text" placeholder="jane_doe" value={form.username} onChange={setField('username')} error={errors.username} icon="user" autoComplete="username" disabled={isLoading} />
          </div>

          {/* Password */}
          <div style={{ marginBottom: 6 }}>
            <label style={{ fontSize: 13, fontWeight: 500, color: 'var(--nodex-muted)', display: 'block', marginBottom: 6 }}>Password</label>
            <TextInput type="password" placeholder="Create a strong password" value={form.password} onChange={setField('password')} error={errors.password} icon="lock" autoComplete="new-password" showPasswordToggle showStrength disabled={isLoading} />
          </div>

          {/* Confirm Password */}
          <div style={{ marginBottom: 24 }}>
            <label style={{ fontSize: 13, fontWeight: 500, color: 'var(--nodex-muted)', display: 'block', marginBottom: 6 }}>Confirm Password</label>
            <TextInput type="password" placeholder="Repeat your password" value={form.confirmPassword} onChange={setField('confirmPassword')} error={errors.confirmPassword} icon="lock" autoComplete="new-password" showPasswordToggle disabled={isLoading} />
          </div>

          <button type="submit" className="nx-btn nx-btn-primary" disabled={isLoading} style={{ marginBottom: 20 }}>
            {isLoading
              ? <><span className="nx-spinner" /> Creating account...</>
              : <><UserPlus size={18} /> Create Account</>}
          </button>
        </form>

        <p style={{ textAlign: 'center', fontSize: 13, color: 'var(--nodex-muted)', margin: '0 0 16px' }}>
          By creating an account you agree to our{' '}
          <span className="nx-link" style={{ cursor: 'pointer' }}>Terms of Service</span>
          {' '}and{' '}
          <span className="nx-link" style={{ cursor: 'pointer' }}>Privacy Policy</span>.
        </p>

        <button
          className="nx-btn nx-btn-secondary"
          style={{ fontSize: 14 }}
          onClick={() => navigate('login')}
        >
          <ArrowLeft size={16} /> Back to Sign In
        </button>
      </div>
    </div>
  );
}
