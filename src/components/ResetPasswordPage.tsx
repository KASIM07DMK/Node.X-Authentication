import { useState, useEffect } from 'react';
import { KeyRound, ArrowLeft } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { authService } from '../services/authService';
import AuthBrand from './AuthBrand';
import { TextInput } from './FormElements';

export default function ResetPasswordPage() {
  const { resetPassword, navigate, addNotification } = useAuth();
  const [token, setToken] = useState('');
  const [tokenEmail, setTokenEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<{ password?: string; confirmPassword?: string; general?: string }>({});
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const data = authService.getResetToken();
    if (data) { setToken(data.token); setTokenEmail(data.email); }
    else { addNotification('error', 'No reset token found. Please request a new reset link.'); }
  }, [addNotification]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: typeof errors = {};
    if (!password) errs.password = 'Password is required.';
    else if (password.length < 8) errs.password = 'Password must be at least 8 characters.';
    if (!confirmPassword) errs.confirmPassword = 'Please confirm your password.';
    else if (password !== confirmPassword) errs.confirmPassword = 'Passwords do not match.';
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setErrors({});
    setIsLoading(true);
    try {
      await resetPassword(token, password);
    } catch (err: unknown) {
      setErrors({ general: (err as Error).message });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="auth-bg">
      <div className="auth-card">
        <AuthBrand />
        <div style={{ marginBottom: 24 }}>
          <div style={{
            width: 48, height: 48, borderRadius: 12,
            background: 'rgba(37,99,235,0.15)', border: '1px solid rgba(37,99,235,0.3)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 14,
          }}>
            <KeyRound size={22} color="var(--nodex-blue-light)" />
          </div>
          <h2 style={{ fontSize: 20, fontWeight: 700, margin: '0 0 6px', color: 'var(--nodex-text)' }}>Create new password</h2>
          {tokenEmail && (
            <p style={{ color: 'var(--nodex-muted)', fontSize: 13, margin: 0 }}>
              Resetting password for <strong style={{ color: 'var(--nodex-text)' }}>{tokenEmail}</strong>
            </p>
          )}
        </div>

        {errors.general && (
          <div style={{
            background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)',
            borderRadius: 10, padding: '12px 14px', marginBottom: 20, color: '#f87171', fontSize: 14,
          }}>
            ⚠ {errors.general}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div style={{ marginBottom: 6 }}>
            <label style={{ fontSize: 13, fontWeight: 500, color: 'var(--nodex-muted)', display: 'block', marginBottom: 6 }}>New Password</label>
            <TextInput
              type="password" placeholder="Enter new password" value={password}
              onChange={v => { setPassword(v); setErrors(e => ({ ...e, password: undefined })); }}
              error={errors.password} icon="lock" autoComplete="new-password" showPasswordToggle showStrength disabled={isLoading}
            />
          </div>

          <div style={{ marginBottom: 24 }}>
            <label style={{ fontSize: 13, fontWeight: 500, color: 'var(--nodex-muted)', display: 'block', marginBottom: 6 }}>Confirm New Password</label>
            <TextInput
              type="password" placeholder="Repeat new password" value={confirmPassword}
              onChange={v => { setConfirmPassword(v); setErrors(e => ({ ...e, confirmPassword: undefined })); }}
              error={errors.confirmPassword} icon="lock" autoComplete="new-password" showPasswordToggle disabled={isLoading}
            />
          </div>

          <button type="submit" className="nx-btn nx-btn-primary" disabled={isLoading || !token} style={{ marginBottom: 12 }}>
            {isLoading ? <><span className="nx-spinner" /> Resetting...</> : <><KeyRound size={16} /> Reset Password</>}
          </button>
        </form>

        <button className="nx-btn nx-btn-secondary" onClick={() => navigate('login')} style={{ marginTop: 8 }}>
          <ArrowLeft size={16} /> Back to Sign In
        </button>
      </div>
    </div>
  );
}
