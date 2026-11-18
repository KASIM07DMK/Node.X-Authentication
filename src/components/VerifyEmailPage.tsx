import { useState, useEffect } from 'react';
import { Mail, RefreshCw, CheckCircle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { authService } from '../services/authService';
import NodeXLogo from './NodeXLogo';

export default function VerifyEmailPage() {
  const { user, verifyEmail, navigate, addNotification } = useAuth();
  const [isVerifying, setIsVerifying] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [verifyEmail2, setVerifyEmail2] = useState('');

  useEffect(() => {
    const data = authService.getPendingVerifyToken();
    if (data) { setToken(data.token); setVerifyEmail2(data.email); }
  }, []);

  const handleVerify = async () => {
    if (!token) { addNotification('error', 'No verification token found.'); return; }
    setIsVerifying(true);
    try {
      await verifyEmail(token);
    } catch (err: unknown) {
      addNotification('error', (err as Error).message);
    } finally {
      setIsVerifying(false);
    }
  };

  if (user?.emailVerified) {
    return (
      <div className="auth-bg">
        <div className="auth-card" style={{ textAlign: 'center' }}>
          <div style={{ marginBottom: 20 }}>
            <CheckCircle size={56} color="var(--nodex-success)" style={{ margin: '0 auto 16px', display: 'block' }} />
            <h2 style={{ fontSize: 22, fontWeight: 700, margin: '0 0 8px', color: 'var(--nodex-text)' }}>Email Verified!</h2>
            <p style={{ color: 'var(--nodex-muted)', fontSize: 14, margin: 0 }}>Your account is fully active.</p>
          </div>
          <button className="nx-btn nx-btn-primary" onClick={() => navigate('dashboard')}>Go to Dashboard</button>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-bg">
      <div className="auth-card" style={{ textAlign: 'center' }}>
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 20 }}>
          <div className="animate-float"><NodeXLogo size={48} /></div>
        </div>

        <div style={{
          width: 72, height: 72, borderRadius: '50%',
          background: 'rgba(37,99,235,0.1)', border: '2px solid rgba(37,99,235,0.2)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px',
        }}>
          <Mail size={30} color="var(--nodex-blue-light)" />
        </div>

        <h2 style={{ fontSize: 22, fontWeight: 700, margin: '0 0 8px', color: 'var(--nodex-text)' }}>Verify your email</h2>
        <p style={{ color: 'var(--nodex-muted)', fontSize: 14, margin: '0 0 24px', lineHeight: 1.6 }}>
          We sent a verification link to{' '}
          <strong style={{ color: 'var(--nodex-text)' }}>{verifyEmail2 || user?.email}</strong>.
          Click it to activate your account.
        </p>

        {/* Demo convenience */}
        {token && (
          <div style={{
            background: 'rgba(37,99,235,0.08)', border: '1px solid rgba(37,99,235,0.2)',
            borderRadius: 12, padding: '14px 16px', marginBottom: 20, textAlign: 'left',
          }}>
            <p style={{ fontSize: 11, color: 'var(--nodex-muted)', margin: '0 0 6px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              🔧 Demo — Simulate Email Click
            </p>
            <p style={{ fontSize: 13, color: '#60a5fa', margin: 0 }}>
              In a real app this link would be in your email.{' '}
              <button
                className="nx-link"
                style={{ background: 'none', border: 'none', padding: 0, fontSize: 13, fontWeight: 700 }}
                onClick={handleVerify}
              >
                Click here to verify now →
              </button>
            </p>
          </div>
        )}

        <button
          className="nx-btn nx-btn-primary"
          onClick={handleVerify}
          disabled={isVerifying || !token}
          style={{ marginBottom: 12 }}
        >
          {isVerifying
            ? <><span className="nx-spinner" /> Verifying...</>
            : <><CheckCircle size={16} /> Verify Email</>}
        </button>

        <button className="nx-btn nx-btn-secondary" style={{ gap: 8 }} onClick={() => {
          addNotification('info', 'Verification email resent!');
        }}>
          <RefreshCw size={15} /> Resend Email
        </button>

        <p style={{ marginTop: 20, fontSize: 13, color: 'var(--nodex-muted)' }}>
          Already verified?{' '}
          <button className="nx-link" style={{ background: 'none', border: 'none', padding: 0, fontSize: 13 }} onClick={() => navigate('login')}>
            Sign In
          </button>
        </p>
      </div>
    </div>
  );
}
