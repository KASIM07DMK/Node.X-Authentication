import { useState, useEffect, useCallback } from 'react';
import { LogIn, Flame, ShieldCheck, AlertTriangle, Clock } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import AuthBrand from './AuthBrand';
import { TextInput, Checkbox } from './FormElements';
import CloudConfigModal from './CloudConfigModal';
import ThemeToggle from './ThemeToggle';

// ─── Rate limiter ────────────────────────────────────────────────────────────
const MAX_ATTEMPTS   = 3;
const LOCKOUT_MS     = 30_000; // 30 seconds
const LOCKOUT_KEY    = 'nodex_login_lockout';

interface LockoutState { attempts: number; lockedUntil: number | null; }

function getLockout(): LockoutState {
  try {
    const raw = sessionStorage.getItem(LOCKOUT_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* ignore */ }
  return { attempts: 0, lockedUntil: null };
}
function saveLockout(s: LockoutState) {
  sessionStorage.setItem(LOCKOUT_KEY, JSON.stringify(s));
}
function clearLockout() {
  sessionStorage.removeItem(LOCKOUT_KEY);
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
    </svg>
  );
}

function validateLogin(identifier: string, password: string) {
  const errors: { identifier?: string; password?: string } = {};
  if (!identifier.trim()) errors.identifier = 'Email or username is required.';
  if (!password) errors.password = 'Password is required.';
  else if (password.length < 6) errors.password = 'Password must be at least 6 characters.';
  return errors;
}

export default function LoginPage() {
  const { login, loginWithGoogle, navigate, authMode, setAuthMode, addNotification } = useAuth();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [errors, setErrors] = useState<{ identifier?: string; password?: string; general?: string }>({});
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [showCloudModal, setShowCloudModal] = useState(false);

  // Rate-limiter state
  const [lockout, setLockoutState] = useState<LockoutState>(getLockout);
  const [countdown, setCountdown] = useState(0);

  // Countdown ticker
  useEffect(() => {
    if (!lockout.lockedUntil) { setCountdown(0); return; }
    const remaining = Math.max(0, lockout.lockedUntil - Date.now());
    if (remaining === 0) {
      clearLockout();
      setLockoutState({ attempts: 0, lockedUntil: null });
      return;
    }
    setCountdown(Math.ceil(remaining / 1000));
    const interval = setInterval(() => {
      const rem = Math.max(0, (lockout.lockedUntil ?? 0) - Date.now());
      setCountdown(Math.ceil(rem / 1000));
      if (rem === 0) {
        clearInterval(interval);
        clearLockout();
        setLockoutState({ attempts: 0, lockedUntil: null });
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [lockout.lockedUntil]);

  const isLocked = useCallback(() => {
    if (!lockout.lockedUntil) return false;
    if (Date.now() >= lockout.lockedUntil) {
      clearLockout();
      setLockoutState({ attempts: 0, lockedUntil: null });
      return false;
    }
    return true;
  }, [lockout]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLocked()) return;

    const validationErrors = validateLogin(identifier, password);
    if (Object.keys(validationErrors).length) { setErrors(validationErrors); return; }
    setErrors({});
    setIsLoading(true);
    try {
      await login(identifier, password, rememberMe);
      clearLockout();
      setLockoutState({ attempts: 0, lockedUntil: null });
    } catch (err: unknown) {
      const msg = (err as Error).message;
      const current = getLockout();
      const newAttempts = current.attempts + 1;
      if (newAttempts >= MAX_ATTEMPTS) {
        const locked: LockoutState = { attempts: newAttempts, lockedUntil: Date.now() + LOCKOUT_MS };
        saveLockout(locked);
        setLockoutState(locked);
        setErrors({ general: `Too many failed attempts. Please wait ${LOCKOUT_MS / 1000}s.` });
      } else {
        const updated: LockoutState = { attempts: newAttempts, lockedUntil: null };
        saveLockout(updated);
        setLockoutState(updated);
        const rem = MAX_ATTEMPTS - newAttempts;
        setErrors({ general: `${msg} (${rem} attempt${rem === 1 ? '' : 's'} remaining)` });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogle = async () => {
    if (isLocked()) return;
    setIsGoogleLoading(true);
    try {
      await loginWithGoogle();
    } catch (err: unknown) {
      setErrors({ general: (err as Error).message || 'Google sign-in failed. Please try again.' });
    } finally {
      setIsGoogleLoading(false);
    }
  };

  const locked = lockout.lockedUntil !== null && Date.now() < lockout.lockedUntil;

  return (
    <div className="auth-bg">
      {/* Top right theme switcher */}
      <div style={{ position: 'absolute', top: 20, right: 20, zIndex: 20 }}>
        <ThemeToggle compact />
      </div>

      <div className="auth-card">
        {/* Architecture Engine Badge & Quick Switcher */}
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 8, marginBottom: 16 }}>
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
                addNotification('info', 'Active engine switched to Local WebCrypto');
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
                addNotification('success', 'Active engine switched to Firebase Cloud');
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

          <button
            type="button"
            onClick={() => setShowCloudModal(true)}
            title="Configure Cloud credentials"
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--nodex-muted)',
              fontSize: 11,
              cursor: 'pointer',
              textDecoration: 'underline',
              padding: '2px 4px',
            }}
          >
            Config
          </button>
        </div>

        <AuthBrand subtitle="One identity. Infinite possibilities." />

        {/* Lockout banner */}
        {locked && (
          <div style={{
            background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.3)',
            borderRadius: 10, padding: '12px 14px', marginBottom: 20,
            color: '#fbbf24', fontSize: 14, display: 'flex', alignItems: 'center', gap: 10,
          }}>
            <Clock size={16} />
            <div>
              <strong>Too many failed attempts.</strong>
              <div style={{ fontSize: 12, marginTop: 2 }}>Locked for <strong>{countdown}s</strong>. Please wait.</div>
            </div>
          </div>
        )}

        {/* Attempt warning */}
        {!locked && lockout.attempts > 0 && lockout.attempts < MAX_ATTEMPTS && (
          <div style={{
            background: 'rgba(245,158,11,0.07)', border: '1px solid rgba(245,158,11,0.2)',
            borderRadius: 10, padding: '10px 14px', marginBottom: 16,
            color: '#fbbf24', fontSize: 13, display: 'flex', alignItems: 'center', gap: 8,
          }}>
            <AlertTriangle size={14} />
            {MAX_ATTEMPTS - lockout.attempts} attempt{MAX_ATTEMPTS - lockout.attempts === 1 ? '' : 's'} remaining before temporary lockout.
          </div>
        )}

        {errors.general && !locked && (
          <div style={{
            background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)',
            borderRadius: 10, padding: '12px 14px', marginBottom: 20,
            color: '#f87171', fontSize: 14, display: 'flex', alignItems: 'center', gap: 8,
          }}>
            <span>⚠</span> {errors.general}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div style={{ marginBottom: 6 }}>
            <label style={{ fontSize: 13, fontWeight: 500, color: 'var(--nodex-muted)', display: 'block', marginBottom: 6 }}>
              Email or Username
            </label>
            <TextInput
              type="email"
              placeholder="you@example.com"
              value={identifier}
              onChange={v => { setIdentifier(v); setErrors(e => ({ ...e, identifier: undefined })); }}
              error={errors.identifier}
              icon="mail"
              autoComplete="username"
              disabled={isLoading || locked}
            />
          </div>

          <div style={{ marginBottom: 6 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
              <label style={{ fontSize: 13, fontWeight: 500, color: 'var(--nodex-muted)' }}>Password</label>
              <button type="button" className="nx-link" style={{ fontSize: 13, background: 'none', border: 'none', padding: 0 }} onClick={() => navigate('forgot-password')}>
                Forgot password?
              </button>
            </div>
            <TextInput
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={v => { setPassword(v); setErrors(e => ({ ...e, password: undefined })); }}
              error={errors.password}
              icon="lock"
              autoComplete="current-password"
              showPasswordToggle
              disabled={isLoading || locked}
            />
          </div>

          <div style={{ marginBottom: 24 }}>
            <Checkbox checked={rememberMe} onChange={setRememberMe} label="Remember me for 30 days" />
          </div>

          <button type="submit" className="nx-btn nx-btn-primary" disabled={isLoading || locked} style={{ marginBottom: 12 }}>
            {isLoading ? <><span className="nx-spinner" /> Signing in...</> : <><LogIn size={18} /> Sign In</>}
          </button>
        </form>

        <div className="nx-divider">
          <div className="nx-divider-line" />
          <span className="nx-divider-text">or continue with</span>
          <div className="nx-divider-line" />
        </div>

        <button className="nx-btn nx-btn-google" onClick={handleGoogle} disabled={isGoogleLoading || locked} style={{ marginBottom: 28 }}>
          {isGoogleLoading
            ? <><span className="nx-spinner" style={{ borderTopColor: 'var(--nodex-blue-light)' }} /> Connecting...</>
            : <><GoogleIcon /> Continue with Google</>}
        </button>

        <p style={{ textAlign: 'center', fontSize: 14, color: 'var(--nodex-muted)', margin: 0 }}>
          Don't have an account?{' '}
          <button className="nx-link" style={{ background: 'none', border: 'none', padding: 0, fontSize: 14 }} onClick={() => navigate('register')}>
            Create account
          </button>
        </p>
      </div>

      {showCloudModal && (
        <CloudConfigModal
          onClose={() => setShowCloudModal(false)}
          onConfigChanged={(m) => setAuthMode(m)}
          addNotification={addNotification}
        />
      )}
    </div>
  );
}
