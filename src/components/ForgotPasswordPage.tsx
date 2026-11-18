import { useState } from 'react';
import { Send, ArrowLeft, CheckCircle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { authService } from '../services/authService';
import AuthBrand from './AuthBrand';
import { TextInput } from './FormElements';

export default function ForgotPasswordPage() {
  const { sendPasswordReset, navigate } = useAuth();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [resetToken, setResetToken] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) { setError('Email is required.'); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setError('Please enter a valid email address.'); return; }
    setError('');
    setIsLoading(true);
    try {
      await sendPasswordReset(email);
      setSent(true);
      // For demo: expose the reset token
      const tokenData = authService.getResetToken();
      if (tokenData) setResetToken(tokenData.token);
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  if (sent) {
    return (
      <div className="auth-bg">
        <div className="auth-card" style={{ textAlign: 'center' }}>
          <AuthBrand />
          <div style={{ marginBottom: 24 }}>
            <div style={{
              width: 64, height: 64, borderRadius: '50%',
              background: 'rgba(16,185,129,0.15)', border: '1px solid rgba(16,185,129,0.3)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              margin: '0 auto 16px',
            }}>
              <CheckCircle size={28} color="var(--nodex-success)" />
            </div>
            <h2 style={{ fontSize: 20, fontWeight: 700, margin: '0 0 8px', color: 'var(--nodex-text)' }}>Check your inbox</h2>
            <p style={{ color: 'var(--nodex-muted)', fontSize: 14, margin: 0, lineHeight: 1.6 }}>
              We've sent a password reset link to <strong style={{ color: 'var(--nodex-text)' }}>{email}</strong>.
              The link expires in 1 hour.
            </p>
          </div>

          {/* Demo convenience: show reset link */}
          {resetToken && (
            <div style={{
              background: 'rgba(37,99,235,0.1)', border: '1px solid rgba(37,99,235,0.2)',
              borderRadius: 10, padding: '12px 14px', marginBottom: 20, textAlign: 'left',
            }}>
              <p style={{ fontSize: 12, color: 'var(--nodex-muted)', margin: '0 0 8px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                🔧 Demo Mode
              </p>
              <p style={{ fontSize: 13, color: '#60a5fa', margin: 0 }}>
                Your reset link is ready.{' '}
                <button
                  className="nx-link"
                  style={{ background: 'none', border: 'none', padding: 0, fontSize: 13, fontWeight: 700 }}
                  onClick={() => navigate('reset-password')}
                >
                  Click here to reset password →
                </button>
              </p>
            </div>
          )}

          <button className="nx-btn nx-btn-secondary" onClick={() => navigate('login')}>
            <ArrowLeft size={16} /> Back to Sign In
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-bg">
      <div className="auth-card">
        <AuthBrand />
        <div style={{ marginBottom: 28 }}>
          <h2 style={{ fontSize: 20, fontWeight: 700, margin: '0 0 6px', color: 'var(--nodex-text)' }}>Reset your password</h2>
          <p style={{ color: 'var(--nodex-muted)', fontSize: 14, margin: 0 }}>
            Enter your email and we'll send you a secure reset link.
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div style={{ marginBottom: 24 }}>
            <label style={{ fontSize: 13, fontWeight: 500, color: 'var(--nodex-muted)', display: 'block', marginBottom: 6 }}>Email Address</label>
            <TextInput
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={v => { setEmail(v); setError(''); }}
              error={error}
              icon="mail"
              autoComplete="email"
              disabled={isLoading}
            />
          </div>

          <button type="submit" className="nx-btn nx-btn-primary" disabled={isLoading} style={{ marginBottom: 12 }}>
            {isLoading ? <><span className="nx-spinner" /> Sending...</> : <><Send size={16} /> Send Reset Link</>}
          </button>
        </form>

        <button className="nx-btn nx-btn-secondary" onClick={() => navigate('login')} style={{ marginTop: 8 }}>
          <ArrowLeft size={16} /> Back to Sign In
        </button>
      </div>
    </div>
  );
}
