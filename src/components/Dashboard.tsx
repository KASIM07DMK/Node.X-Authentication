import { useState, useEffect, useCallback } from 'react';
import {
  LogOut, Shield, Globe, Bell, Settings, User, ChevronRight,
  Activity, Zap, Star, Lock, CheckCircle, AlertCircle, ExternalLink,
  X, Smartphone, QrCode, Copy, Eye, EyeOff, MailCheck,
  Volume2, VolumeX, Database, Trash2, Download, UserX,
  Mail as MailIcon, Layers, ArrowRight,
  RefreshCw, Info, AlertTriangle, Flame, ShieldCheck,
  Edit3, Monitor, LogIn as LogInIcon, Clock,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import NodeXLogo from './NodeXLogo';
import CloudConfigModal from './CloudConfigModal';
import ThemeToggle from './ThemeToggle';
import SecurityAuditModal from './SecurityAuditModal';
import DriveViewer from './ecosystem/DriveViewer';
import MailViewer from './ecosystem/MailViewer';
import VaultViewer from './ecosystem/VaultViewer';
import { firestoreService } from '../services/firestoreService';
import type { UserSettings } from '../services/firestoreService';
import confetti from 'canvas-confetti';

// ─── Shared modal shell ─────────────────────────────────────────────────────
function Modal({ title, icon, onClose, children }: {
  title: string; icon: React.ReactNode; onClose: () => void; children: React.ReactNode;
}) {
  // close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 1000,
      background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(8px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16,
      animation: 'fadeIn 0.15s ease',
    }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div style={{
        background: 'var(--nodex-card)', border: '1px solid var(--nodex-border)',
        borderRadius: 20, width: '100%', maxWidth: 520,
        boxShadow: '0 40px 100px rgba(0,0,0,0.6)', animation: 'slideUp 0.25s cubic-bezier(0.16,1,0.3,1)',
        maxHeight: '90vh', display: 'flex', flexDirection: 'column',
      }}>
        {/* Header */}
        <div style={{
          padding: '20px 24px', borderBottom: '1px solid var(--nodex-border)',
          display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0,
        }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: 'rgba(37,99,235,0.15)', border: '1px solid rgba(37,99,235,0.25)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'var(--nodex-blue-light)',
          }}>{icon}</div>
          <span style={{ fontSize: 16, fontWeight: 700, color: 'var(--nodex-text)', flex: 1 }}>{title}</span>
          <button onClick={onClose} style={{
            background: 'rgba(255,255,255,0.05)', border: '1px solid var(--nodex-border)',
            borderRadius: 8, cursor: 'pointer', color: 'var(--nodex-muted)',
            width: 30, height: 30, display: 'flex', alignItems: 'center', justifyContent: 'center',
            transition: 'background 0.2s',
          }}
            onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.1)')}
            onMouseLeave={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.05)')}
          >
            <X size={15} />
          </button>
        </div>
        {/* Body */}
        <div style={{ overflowY: 'auto', flex: 1 }}>{children}</div>
      </div>
    </div>
  );
}

// ─── Toggle switch ──────────────────────────────────────────────────────────
function Toggle({ value, onChange, disabled }: { value: boolean; onChange: (v: boolean) => void; disabled?: boolean }) {
  return (
    <button
      onClick={() => !disabled && onChange(!value)}
      style={{
        width: 44, height: 24, borderRadius: 12, border: 'none', cursor: disabled ? 'not-allowed' : 'pointer',
        background: value ? 'var(--nodex-blue)' : 'rgba(255,255,255,0.1)',
        position: 'relative', transition: 'background 0.25s', flexShrink: 0,
        boxShadow: value ? '0 0 12px rgba(37,99,235,0.4)' : 'none',
        opacity: disabled ? 0.5 : 1,
      }}
      aria-pressed={value}
    >
      <div style={{
        position: 'absolute', top: 3, left: value ? 23 : 3, width: 18, height: 18,
        borderRadius: '50%', background: '#fff',
        transition: 'left 0.25s cubic-bezier(0.16,1,0.3,1)',
        boxShadow: '0 2px 6px rgba(0,0,0,0.3)',
      }} />
    </button>
  );
}

// ─── Setting row ────────────────────────────────────────────────────────────
function SettingRow({ label, desc, value, onChange, disabled }: {
  label: string; desc?: string; value: boolean; onChange: (v: boolean) => void; disabled?: boolean;
}) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 12, padding: '14px 0',
      borderBottom: '1px solid var(--nodex-border)',
    }}>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--nodex-text)' }}>{label}</div>
        {desc && <div style={{ fontSize: 12, color: 'var(--nodex-muted)', marginTop: 2 }}>{desc}</div>}
      </div>
      <Toggle value={value} onChange={onChange} disabled={disabled} />
    </div>
  );
}

// ─── 2FA Modal ─────────────────────────────────────────────────────────────
const FAKE_SECRET = 'JBSWY3DPEHPK3PXP';
const FAKE_BACKUP = ['A1B2-C3D4', 'E5F6-G7H8', 'I9J0-K1L2', 'M3N4-O5P6', 'Q7R8-S9T0', 'U1V2-W3X4'];

function TwoFAModal({ settings, onSave, onClose, addNotification }: {
  settings: UserSettings['twoFA'];
  onSave: (s: UserSettings['twoFA']) => void;
  onClose: () => void;
  addNotification: (t: 'success' | 'error' | 'info', m: string) => void;
}) {
  const [local, setLocal] = useState({ ...settings });
  const [step, setStep] = useState<'overview' | 'setup' | 'verify' | 'backup'>(settings.setupComplete ? 'overview' : 'overview');
  const [code, setCode] = useState('');
  const [codeError, setCodeError] = useState('');
  const [copiedSecret, setCopiedSecret] = useState(false);
  const [showBackup, setShowBackup] = useState(false);
  const [disableConfirm, setDisableConfirm] = useState(false);

  const save = useCallback((patch: Partial<UserSettings['twoFA']>) => {
    const updated = { ...local, ...patch };
    setLocal(updated);
    onSave(updated);
  }, [local, onSave]);

  const handleVerifyCode = () => {
    if (code.length !== 6 || !/^\d{6}$/.test(code)) {
      setCodeError('Enter a valid 6-digit code.');
      return;
    }
    // Accept any 6-digit code for demo
    setCodeError('');
    save({ enabled: true, setupComplete: true, backupCodesViewed: false });
    setStep('backup');
    addNotification('success', 'Two-factor authentication enabled!');
  };

  const handleDisable = () => {
    save({ enabled: false, setupComplete: false, backupCodesViewed: false });
    setDisableConfirm(false);
    addNotification('info', '2FA has been disabled.');
  };

  const copySecret = () => {
    navigator.clipboard.writeText(FAKE_SECRET).catch(() => {});
    setCopiedSecret(true);
    setTimeout(() => setCopiedSecret(false), 2000);
  };

  return (
    <Modal title="Two-Factor Authentication" icon={<Shield size={18} />} onClose={onClose}>
      <div style={{ padding: '20px 24px' }}>

        {/* Overview */}
        {step === 'overview' && (
          <>
            {/* Status banner */}
            <div style={{
              borderRadius: 12, padding: '14px 16px', marginBottom: 20,
              background: local.enabled ? 'rgba(16,185,129,0.1)' : 'rgba(245,158,11,0.08)',
              border: `1px solid ${local.enabled ? 'rgba(16,185,129,0.25)' : 'rgba(245,158,11,0.2)'}`,
              display: 'flex', alignItems: 'center', gap: 12,
            }}>
              {local.enabled
                ? <><CheckCircle size={18} color="#10b981" /><div><div style={{ fontSize: 14, fontWeight: 600, color: '#10b981' }}>2FA is Enabled</div><div style={{ fontSize: 12, color: 'var(--nodex-muted)', marginTop: 2 }}>Your account is protected with two-factor authentication.</div></div></>
                : <><AlertTriangle size={18} color="#f59e0b" /><div><div style={{ fontSize: 14, fontWeight: 600, color: '#f59e0b' }}>2FA is Disabled</div><div style={{ fontSize: 12, color: 'var(--nodex-muted)', marginTop: 2 }}>Enable 2FA to significantly increase account security.</div></div></>
              }
            </div>

            {/* Method selector */}
            <div style={{ marginBottom: 20 }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--nodex-muted)', marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.07em' }}>Authentication Method</div>
              {([
                { id: 'app', icon: <QrCode size={18} />, label: 'Authenticator App', desc: 'Google Authenticator, Authy, etc.', recommended: true },
                { id: 'sms',  icon: <Smartphone size={18} />, label: 'SMS / Text Message', desc: 'Code sent to your phone', recommended: false },
                { id: 'email', icon: <MailCheck size={18} />, label: 'Email OTP', desc: 'Code sent to your email', recommended: false },
              ] as const).map(m => (
                <div
                  key={m.id}
                  onClick={() => !local.enabled && save({ method: m.id })}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px',
                    borderRadius: 10, marginBottom: 8, cursor: local.enabled ? 'default' : 'pointer',
                    border: `1.5px solid ${local.method === m.id ? 'var(--nodex-blue)' : 'var(--nodex-border)'}`,
                    background: local.method === m.id ? 'rgba(37,99,235,0.08)' : 'var(--nodex-surface)',
                    transition: 'all 0.2s',
                  }}
                >
                  <div style={{ color: local.method === m.id ? 'var(--nodex-blue-light)' : 'var(--nodex-muted)' }}>{m.icon}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--nodex-text)' }}>{m.label}</span>
                      {m.recommended && <span className="nx-badge nx-badge-blue" style={{ fontSize: 10 }}>Recommended</span>}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--nodex-muted)' }}>{m.desc}</div>
                  </div>
                  {local.method === m.id && <CheckCircle size={16} color="var(--nodex-blue-light)" />}
                </div>
              ))}
            </div>

            {/* Backup codes */}
            {local.enabled && (
              <div style={{ marginBottom: 20 }}>
                <button
                  onClick={() => { setShowBackup(b => !b); save({ backupCodesViewed: true }); }}
                  style={{
                    width: '100%', background: 'var(--nodex-surface)', border: '1px solid var(--nodex-border)',
                    borderRadius: 10, padding: '12px 16px', cursor: 'pointer', color: 'var(--nodex-text)',
                    display: 'flex', alignItems: 'center', gap: 10, fontSize: 14, fontWeight: 600,
                    transition: 'background 0.2s',
                  }}
                  onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.07)')}
                  onMouseLeave={e => (e.currentTarget.style.background = 'var(--nodex-surface)')}
                >
                  {showBackup ? <EyeOff size={15} /> : <Eye size={15} />}
                  {showBackup ? 'Hide' : 'View'} Backup Codes
                  {!local.backupCodesViewed && <span className="nx-badge nx-badge-yellow" style={{ marginLeft: 'auto', fontSize: 10 }}>Not viewed</span>}
                </button>
                {showBackup && (
                  <div style={{
                    marginTop: 10, padding: '14px 16px', borderRadius: 10,
                    background: 'rgba(0,0,0,0.3)', border: '1px solid var(--nodex-border)',
                  }}>
                    <div style={{ fontSize: 12, color: 'var(--nodex-muted)', marginBottom: 10 }}>
                      Store these codes safely. Each can be used once if you lose access to your authenticator.
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                      {FAKE_BACKUP.map(c => (
                        <div key={c} style={{
                          fontFamily: 'monospace', fontSize: 13, fontWeight: 700, color: 'var(--nodex-text)',
                          background: 'rgba(255,255,255,0.04)', borderRadius: 6, padding: '6px 10px', textAlign: 'center',
                        }}>{c}</div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Action buttons */}
            <div style={{ display: 'flex', gap: 10 }}>
              {!local.enabled ? (
                <button className="nx-btn nx-btn-primary" onClick={() => setStep('setup')}>
                  <Shield size={16} /> Enable 2FA
                </button>
              ) : (
                <>
                  {!disableConfirm ? (
                    <button className="nx-btn nx-btn-secondary" style={{ color: 'var(--nodex-error)', borderColor: 'rgba(239,68,68,0.3)' }} onClick={() => setDisableConfirm(true)}>
                      <X size={15} /> Disable 2FA
                    </button>
                  ) : (
                    <div style={{ flex: 1, background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 10, padding: '12px 14px' }}>
                      <div style={{ fontSize: 13, color: '#f87171', marginBottom: 10 }}>Are you sure? This will remove 2FA protection from your account.</div>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button className="nx-btn" style={{ flex: 1, background: 'rgba(239,68,68,0.2)', color: '#f87171', border: 'none', fontSize: 13, padding: '8px' }} onClick={handleDisable}>Yes, Disable</button>
                        <button className="nx-btn nx-btn-secondary" style={{ flex: 1, fontSize: 13, padding: '8px' }} onClick={() => setDisableConfirm(false)}>Cancel</button>
                      </div>
                    </div>
                  )}
                </>
              )}
              <button className="nx-btn nx-btn-secondary" style={{ width: 'auto', padding: '10px 16px' }} onClick={onClose}>Done</button>
            </div>
          </>
        )}

        {/* Setup step */}
        {step === 'setup' && (
          <>
            <div style={{ marginBottom: 20 }}>
              <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--nodex-text)', marginBottom: 6 }}>
                {local.method === 'app' ? 'Scan QR Code' : local.method === 'sms' ? 'Phone Verification' : 'Email Verification'}
              </div>
              {local.method === 'app' && (
                <>
                  <p style={{ fontSize: 13, color: 'var(--nodex-muted)', marginBottom: 16, lineHeight: 1.6 }}>
                    Open your authenticator app (Google Authenticator, Authy, etc.) and scan this QR code, or enter the secret key manually.
                  </p>
                  {/* Fake QR code using CSS grid */}
                  <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 16 }}>
                    <div style={{
                      width: 160, height: 160, background: '#fff', borderRadius: 12, padding: 12,
                      display: 'grid', gridTemplateColumns: 'repeat(10, 1fr)', gap: 2,
                      boxShadow: '0 0 30px rgba(37,99,235,0.2)',
                    }}>
                      {/* Render a decorative QR-like pattern */}
                      {Array.from({ length: 100 }).map((_, i) => {
                        // Corner squares
                        const r = Math.floor(i / 10), c = i % 10;
                        const inTL = r < 3 && c < 3;
                        const inTR = r < 3 && c > 6;
                        const inBL = r > 6 && c < 3;
                        const isCorner = inTL || inTR || inBL;
                        const rnd = ((i * 7 + 13) % 17) > 8;
                        return (
                          <div key={i} style={{
                            background: (isCorner || rnd) ? '#000' : 'transparent',
                            borderRadius: 1,
                          }} />
                        );
                      })}
                    </div>
                  </div>
                  {/* Secret key */}
                  <div style={{ marginBottom: 16 }}>
                    <div style={{ fontSize: 12, color: 'var(--nodex-muted)', marginBottom: 6 }}>Manual entry key</div>
                    <div style={{
                      display: 'flex', alignItems: 'center', gap: 8, background: 'rgba(0,0,0,0.3)',
                      border: '1px solid var(--nodex-border)', borderRadius: 8, padding: '8px 12px',
                    }}>
                      <code style={{ flex: 1, fontFamily: 'monospace', fontSize: 14, color: 'var(--nodex-blue-light)', letterSpacing: '0.1em' }}>
                        {FAKE_SECRET}
                      </code>
                      <button onClick={copySecret} style={{
                        background: 'none', border: 'none', cursor: 'pointer', color: copiedSecret ? '#10b981' : 'var(--nodex-muted)',
                        display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, fontWeight: 600, padding: 4,
                      }}>
                        <Copy size={13} /> {copiedSecret ? 'Copied!' : 'Copy'}
                      </button>
                    </div>
                  </div>
                </>
              )}
              {(local.method === 'sms' || local.method === 'email') && (
                <p style={{ fontSize: 13, color: 'var(--nodex-muted)', marginBottom: 16, lineHeight: 1.6 }}>
                  A 6-digit verification code has been sent to your {local.method === 'sms' ? 'phone number' : 'email address'}.
                  Enter it below to complete setup. <strong style={{ color: 'var(--nodex-blue-light)' }}>(Demo: enter any 6 digits)</strong>
                </p>
              )}
            </div>

            {/* Code input */}
            <div style={{ marginBottom: 20 }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--nodex-muted)', marginBottom: 8 }}>
                Enter the 6-digit code from your {local.method === 'app' ? 'authenticator app' : local.method === 'sms' ? 'phone' : 'email'}
                {local.method === 'app' && <span style={{ color: 'var(--nodex-blue-light)', fontWeight: 400 }}> (Demo: any 6 digits)</span>}
              </div>
              <input
                type="text" inputMode="numeric" maxLength={6}
                placeholder="000000"
                value={code} onChange={e => { setCode(e.target.value.replace(/\D/g, '')); setCodeError(''); }}
                style={{
                  width: '100%', background: 'var(--nodex-surface)', border: `1.5px solid ${codeError ? 'var(--nodex-error)' : 'var(--nodex-border)'}`,
                  borderRadius: 10, padding: '14px 16px', color: 'var(--nodex-text)', fontSize: 24,
                  fontFamily: 'monospace', letterSpacing: '0.4em', textAlign: 'center', outline: 'none', boxSizing: 'border-box',
                }}
                onFocus={e => { if (!codeError) e.target.style.borderColor = 'var(--nodex-blue)'; }}
                onBlur={e => { if (!codeError) e.target.style.borderColor = 'var(--nodex-border)'; }}
              />
              {codeError && <div className="nx-error-msg" style={{ marginTop: 6 }}><AlertCircle size={12} /> {codeError}</div>}
            </div>

            <div style={{ display: 'flex', gap: 10 }}>
              <button className="nx-btn nx-btn-primary" onClick={handleVerifyCode} disabled={code.length !== 6}>
                <CheckCircle size={16} /> Verify & Enable
              </button>
              <button className="nx-btn nx-btn-secondary" style={{ width: 'auto', padding: '10px 16px' }} onClick={() => setStep('overview')}>
                Back
              </button>
            </div>
          </>
        )}

        {/* Backup codes step */}
        {step === 'backup' && (
          <>
            <div style={{ textAlign: 'center', marginBottom: 20 }}>
              <div style={{
                width: 56, height: 56, borderRadius: '50%', background: 'rgba(16,185,129,0.15)',
                border: '1px solid rgba(16,185,129,0.3)', display: 'flex', alignItems: 'center',
                justifyContent: 'center', margin: '0 auto 12px',
              }}>
                <CheckCircle size={26} color="#10b981" />
              </div>
              <div style={{ fontSize: 17, fontWeight: 700, color: 'var(--nodex-text)', marginBottom: 6 }}>2FA Enabled Successfully!</div>
              <div style={{ fontSize: 13, color: 'var(--nodex-muted)' }}>Save these backup codes somewhere safe. You can use them if you lose access to your authenticator.</div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginBottom: 20 }}>
              {FAKE_BACKUP.map(c => (
                <div key={c} style={{
                  fontFamily: 'monospace', fontSize: 13, fontWeight: 700, color: 'var(--nodex-text)',
                  background: 'rgba(255,255,255,0.04)', border: '1px solid var(--nodex-border)',
                  borderRadius: 8, padding: '8px 12px', textAlign: 'center',
                }}>{c}</div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button className="nx-btn nx-btn-primary" onClick={() => { save({ backupCodesViewed: true }); setStep('overview'); }}>
                <CheckCircle size={16} /> I've Saved My Codes
              </button>
              <button className="nx-btn nx-btn-secondary" style={{ width: 'auto', padding: '10px 16px' }}
                onClick={() => { navigator.clipboard.writeText(FAKE_BACKUP.join('\n')).catch(() => {}); addNotification('success', 'Backup codes copied!'); }}>
                <Copy size={14} />
              </button>
            </div>
          </>
        )}
      </div>
    </Modal>
  );
}

// ─── Notifications Modal ────────────────────────────────────────────────────
function NotificationsModal({ settings, onSave, onClose, addNotification }: {
  settings: UserSettings['notifications'];
  onSave: (s: UserSettings['notifications']) => void;
  onClose: () => void;
  addNotification: (t: 'success' | 'error' | 'info', m: string) => void;
}) {
  const [local, setLocal] = useState({ ...settings });

  const set = (key: keyof UserSettings['notifications']) => (v: boolean) => {
    const updated = { ...local, [key]: v };
    setLocal(updated);
    onSave(updated);
    addNotification('success', 'Notification preference saved.');
  };

  return (
    <Modal title="Notification Preferences" icon={<Bell size={18} />} onClose={onClose}>
      <div style={{ padding: '20px 24px' }}>

        {/* Email notifications */}
        <div style={{ marginBottom: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <MailIcon size={15} color="var(--nodex-blue-light)" />
            <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--nodex-text)', textTransform: 'uppercase', letterSpacing: '0.07em' }}>Email</span>
          </div>
          <SettingRow label="Security Alerts" desc="Login attempts, password changes, 2FA events" value={local.emailSecurity} onChange={set('emailSecurity')} />
          <SettingRow label="Product Updates" desc="New Node.X features and improvements" value={local.emailProductUpdates} onChange={set('emailProductUpdates')} />
          <SettingRow label="Newsletter" desc="Tips, resources, and Node.X ecosystem news" value={local.emailNewsletter} onChange={set('emailNewsletter')} />
          <SettingRow label="Weekly Digest" desc="Summary of your account activity" value={local.weeklyDigest} onChange={set('weeklyDigest')} />
        </div>

        {/* Push notifications */}
        <div style={{ marginBottom: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <Bell size={15} color="#f59e0b" />
            <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--nodex-text)', textTransform: 'uppercase', letterSpacing: '0.07em' }}>Push</span>
          </div>
          <SettingRow
            label="Browser Push Notifications"
            desc="Real-time alerts in your browser"
            value={local.pushBrowser}
            onChange={v => {
              if (v && 'Notification' in window) {
                Notification.requestPermission().then(perm => {
                  if (perm === 'granted') { set('pushBrowser')(true); }
                  else { addNotification('info', 'Browser notification permission denied.'); }
                });
              } else { set('pushBrowser')(v); }
            }}
          />
          <SettingRow label="Mobile Push" desc="Alerts on your Node.X mobile app" value={local.pushMobile} onChange={set('pushMobile')} />
        </div>

        {/* Security */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <Shield size={15} color="#10b981" />
            <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--nodex-text)', textTransform: 'uppercase', letterSpacing: '0.07em' }}>Security</span>
          </div>
          <SettingRow label="Login Alerts" desc="Get notified of new sign-ins to your account" value={local.loginAlerts} onChange={set('loginAlerts')} />
        </div>

        <div style={{ marginTop: 20, display: 'flex', gap: 10 }}>
          <button className="nx-btn nx-btn-secondary" style={{ width: 'auto', padding: '10px 20px' }} onClick={onClose}>Close</button>
          <button className="nx-btn nx-btn-secondary" style={{ width: 'auto', padding: '10px 20px', fontSize: 13, color: 'var(--nodex-muted)' }}
            onClick={() => {
              const all: UserSettings['notifications'] = {
                emailSecurity: false, emailNewsletter: false, emailProductUpdates: false,
                pushBrowser: false, pushMobile: false, loginAlerts: false, weeklyDigest: false,
              };
              setLocal(all); onSave(all);
              addNotification('info', 'All notifications disabled.');
            }}>
            <VolumeX size={14} /> Disable All
          </button>
          <button className="nx-btn nx-btn-secondary" style={{ width: 'auto', padding: '10px 20px', fontSize: 13 }}
            onClick={() => {
              const all: UserSettings['notifications'] = {
                emailSecurity: true, emailNewsletter: true, emailProductUpdates: true,
                pushBrowser: local.pushBrowser, pushMobile: true, loginAlerts: true, weeklyDigest: true,
              };
              setLocal(all); onSave(all);
              addNotification('success', 'All notifications enabled.');
            }}>
            <Volume2 size={14} /> Enable All
          </button>
        </div>
      </div>
    </Modal>
  );
}

// ─── Privacy Modal ──────────────────────────────────────────────────────────
function PrivacyModal({ settings, onSave, onClose, addNotification }: {
  settings: UserSettings['privacy'];
  onSave: (s: UserSettings['privacy']) => void;
  onClose: () => void;
  addNotification: (t: 'success' | 'error' | 'info' | 'warning', m: string) => void;
}) {
  const [local, setLocal] = useState({ ...settings });
  const [confirmDelete, setConfirmDelete] = useState(false);

  const set = (key: keyof Omit<UserSettings['privacy'], 'dataRetentionDays'>) => (v: boolean) => {
    const updated = { ...local, [key]: v };
    setLocal(updated);
    onSave(updated);
    addNotification('success', 'Privacy setting updated.');
  };

  return (
    <Modal title="Privacy Controls" icon={<Globe size={18} />} onClose={onClose}>
      <div style={{ padding: '20px 24px' }}>

        {/* Visibility */}
        <div style={{ marginBottom: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <Eye size={15} color="#6366f1" />
            <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--nodex-text)', textTransform: 'uppercase', letterSpacing: '0.07em' }}>Visibility</span>
          </div>
          <SettingRow label="Public Profile" desc="Allow others in the Node.X ecosystem to find your profile" value={local.profileVisible} onChange={set('profileVisible')} />
          <SettingRow label="Third-Party App Access" desc="Allow Node.X ecosystem apps to access your profile" value={local.thirdPartyIntegrations} onChange={set('thirdPartyIntegrations')} />
        </div>

        {/* Data & Analytics */}
        <div style={{ marginBottom: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <Database size={15} color="#f59e0b" />
            <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--nodex-text)', textTransform: 'uppercase', letterSpacing: '0.07em' }}>Data & Analytics</span>
          </div>
          <SettingRow label="Activity Tracking" desc="Help improve Node.X by sharing usage analytics" value={local.activityTracking} onChange={set('activityTracking')} />
          <SettingRow label="Share Usage Data" desc="Allow Node.X to use anonymised data for research" value={local.shareUsageData} onChange={set('shareUsageData')} />
          <SettingRow label="Personalised Ads" desc="Show relevant ads across the Node.X ecosystem" value={local.personalisedAds} onChange={set('personalisedAds')} />
        </div>

        {/* Data retention */}
        <div style={{ marginBottom: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
            <RefreshCw size={15} color="#10b981" />
            <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--nodex-text)', textTransform: 'uppercase', letterSpacing: '0.07em' }}>Data Retention</span>
          </div>
          <div style={{ fontSize: 13, color: 'var(--nodex-muted)', marginBottom: 10 }}>How long Node.X keeps your activity data:</div>
          <div style={{ display: 'flex', gap: 8 }}>
            {([30, 90, 365] as const).map(days => (
              <button
                key={days}
                onClick={() => { const u = { ...local, dataRetentionDays: days }; setLocal(u); onSave(u); addNotification('success', `Data retention set to ${days} days.`); }}
                style={{
                  flex: 1, padding: '10px', borderRadius: 8, cursor: 'pointer', fontSize: 13, fontWeight: 600,
                  border: `1.5px solid ${local.dataRetentionDays === days ? 'var(--nodex-blue)' : 'var(--nodex-border)'}`,
                  background: local.dataRetentionDays === days ? 'rgba(37,99,235,0.1)' : 'var(--nodex-surface)',
                  color: local.dataRetentionDays === days ? 'var(--nodex-blue-light)' : 'var(--nodex-muted)',
                  transition: 'all 0.2s',
                }}
              >
                {days === 365 ? '1 year' : `${days} days`}
              </button>
            ))}
          </div>
        </div>

        {/* Data actions */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 20 }}>
          <button
            className="nx-btn nx-btn-secondary"
            style={{ fontSize: 13, gap: 8 }}
            onClick={() => addNotification('info', 'Your data export will be emailed to you within 24 hours.')}
          >
            <Download size={15} /> Export My Data
          </button>

          {!confirmDelete ? (
            <button
              className="nx-btn"
              style={{ fontSize: 13, background: 'rgba(239,68,68,0.08)', color: 'var(--nodex-error)', border: '1px solid rgba(239,68,68,0.25)', gap: 8 }}
              onClick={() => setConfirmDelete(true)}
            >
              <UserX size={15} /> Request Account Deletion
            </button>
          ) : (
            <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 10, padding: '14px 16px' }}>
              <div style={{ fontSize: 13, color: '#f87171', marginBottom: 10 }}>
                <strong>This action cannot be undone.</strong> All your data will be permanently deleted within 30 days.
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="nx-btn" style={{ flex: 1, background: 'rgba(239,68,68,0.2)', color: '#f87171', border: 'none', fontSize: 13, padding: '8px' }}
                  onClick={() => { setConfirmDelete(false); addNotification('info', 'Account deletion request submitted. We\'ll email you a confirmation.'); }}>
                  <Trash2 size={13} /> Confirm Delete
                </button>
                <button className="nx-btn nx-btn-secondary" style={{ flex: 1, fontSize: 13, padding: '8px' }} onClick={() => setConfirmDelete(false)}>Cancel</button>
              </div>
            </div>
          )}
        </div>

        <button className="nx-btn nx-btn-secondary" style={{ width: 'auto', padding: '10px 20px' }} onClick={onClose}>Close</button>
      </div>
    </Modal>
  );
}

// ─── Ecosystem App Modal ────────────────────────────────────────────────────
function EcosystemModal({ app, appKey, user, onConnect, onDisconnect, connected, onClose }: {
  app: { name: string; desc: string; icon: string; features: string[]; color: string };
  appKey: EcosystemKey;
  user: NonNullable<ReturnType<typeof useAuth>['user']>;
  connected: boolean;
  onConnect: () => void;
  onDisconnect: () => void;
  onClose: () => void;
}) {
  const [connecting, setConnecting] = useState(false);
  const [localConnected, setLocalConnected] = useState(connected);
  const [activeTab, setActiveTab] = useState<'app' | 'details'>(connected ? 'app' : 'details');

  const handleConnect = async () => {
    setConnecting(true);
    await new Promise(r => setTimeout(r, 800));
    setConnecting(false);
    setLocalConnected(true);
    setActiveTab('app');
    onConnect();
  };

  const handleDisconnect = () => {
    setLocalConnected(false);
    setActiveTab('details');
    onDisconnect();
  };

  return (
    <Modal title={app.name} icon={<span style={{ fontSize: 18 }}>{app.icon}</span>} onClose={onClose}>
      <div style={{ padding: '20px 24px' }}>
        {/* Navigation Tab Bar if Connected */}
        {localConnected && (
          <div style={{
            display: 'flex',
            gap: 6,
            background: 'var(--nodex-surface)',
            border: '1px solid var(--nodex-border)',
            borderRadius: 12,
            padding: 3,
            marginBottom: 16,
          }}>
            <button
              type="button"
              onClick={() => setActiveTab('app')}
              style={{
                flex: 1,
                background: activeTab === 'app' ? 'var(--nodex-card)' : 'transparent',
                border: activeTab === 'app' ? '1px solid var(--nodex-border)' : 'none',
                borderRadius: 9,
                color: activeTab === 'app' ? 'var(--nodex-text)' : 'var(--nodex-muted)',
                padding: '6px 12px',
                fontSize: 12,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              🚀 Launch {app.name}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('details')}
              style={{
                flex: 1,
                background: activeTab === 'details' ? 'var(--nodex-card)' : 'transparent',
                border: activeTab === 'details' ? '1px solid var(--nodex-border)' : 'none',
                borderRadius: 9,
                color: activeTab === 'details' ? 'var(--nodex-text)' : 'var(--nodex-muted)',
                padding: '6px 12px',
                fontSize: 12,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              ⚙️ App Settings & Info
            </button>
          </div>
        )}

        {/* Dynamic Interactive Micro-App View */}
        {localConnected && activeTab === 'app' ? (
          <div>
            {appKey === 'vault' && <VaultViewer userId={user.id} />}
            {appKey === 'drive' && <DriveViewer userId={user.id} />}
            {appKey === 'mail' && <MailViewer userEmail={user.email} />}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 16 }}>
              <button
                className="nx-btn nx-btn-secondary"
                style={{ width: 'auto', padding: '8px 16px', fontSize: 12, color: 'var(--nodex-error)', borderColor: 'rgba(239,68,68,0.3)' }}
                onClick={handleDisconnect}
              >
                Disconnect
              </button>
              <button className="nx-btn nx-btn-secondary" style={{ width: 'auto', padding: '8px 16px', fontSize: 12 }} onClick={onClose}>
                Close
              </button>
            </div>
          </div>
        ) : (
          /* Standard Connection & Details View */
          <>
            {/* App header */}
            <div style={{
              borderRadius: 14, padding: '20px', marginBottom: 20,
              background: `linear-gradient(135deg, ${app.color}15, ${app.color}08)`,
              border: `1px solid ${app.color}20`,
            }}>
              <div style={{ fontSize: 36, marginBottom: 10 }}>{app.icon}</div>
              <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--nodex-text)', marginBottom: 4 }}>{app.name}</div>
              <div style={{ fontSize: 13, color: 'var(--nodex-muted)', lineHeight: 1.6 }}>{app.desc}</div>
            </div>

            {/* Features */}
            <div style={{ marginBottom: 20 }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--nodex-muted)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 10 }}>Features</div>
              {app.features.map(f => (
                <div key={f} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 0', borderBottom: '1px solid var(--nodex-border)' }}>
                  <CheckCircle size={14} color={app.color} style={{ flexShrink: 0 }} />
                  <span style={{ fontSize: 13, color: 'var(--nodex-text)' }}>{f}</span>
                </div>
              ))}
            </div>

            {/* Status */}
            <div style={{
              borderRadius: 10, padding: '12px 14px', marginBottom: 20,
              background: localConnected ? 'rgba(16,185,129,0.1)' : 'rgba(37,99,235,0.08)',
              border: `1px solid ${localConnected ? 'rgba(16,185,129,0.25)' : 'rgba(37,99,235,0.2)'}`,
              display: 'flex', alignItems: 'center', gap: 10,
            }}>
              {localConnected
                ? <><CheckCircle size={16} color="#10b981" /><span style={{ fontSize: 13, color: '#10b981', fontWeight: 600 }}>Connected to your Node.X account</span></>
                : <><Info size={16} color="var(--nodex-blue-light)" /><span style={{ fontSize: 13, color: 'var(--nodex-blue-light)' }}>Not yet connected — connect for single sign-on</span></>}
            </div>

            <div style={{ display: 'flex', gap: 10 }}>
              {!localConnected ? (
                <button className="nx-btn nx-btn-primary" onClick={handleConnect} disabled={connecting}>
                  {connecting ? <><span className="nx-spinner" /> Connecting...</> : <><ArrowRight size={16} /> Connect & Launch {app.name}</>}
                </button>
              ) : (
                <button className="nx-btn nx-btn-secondary" style={{ color: 'var(--nodex-error)', borderColor: 'rgba(239,68,68,0.3)' }} onClick={handleDisconnect}>
                  <X size={15} /> Disconnect
                </button>
              )}
              <button className="nx-btn nx-btn-secondary" style={{ width: 'auto', padding: '10px 16px' }} onClick={onClose}>Close</button>
            </div>
          </>
        )}
      </div>
    </Modal>
  );
}

// ─── Main sub-components ────────────────────────────────────────────────────
function StatCard({ icon, label, value, accent, onClick }: { icon: React.ReactNode; label: string; value: string; accent?: string; onClick?: () => void }) {
  return (
    <div
      className="dashboard-card"
      style={{ display: 'flex', alignItems: 'center', gap: 16, cursor: onClick ? 'pointer' : 'default' }}
      onClick={onClick}
      onMouseEnter={onClick ? e => ((e.currentTarget as HTMLDivElement).style.borderColor = 'rgba(255,255,255,0.15)') : undefined}
      onMouseLeave={onClick ? e => ((e.currentTarget as HTMLDivElement).style.borderColor = 'var(--nodex-border)') : undefined}
    >
      <div style={{
        width: 44, height: 44, borderRadius: 12,
        background: accent ? `${accent}20` : 'rgba(37,99,235,0.1)',
        border: `1px solid ${accent ? `${accent}30` : 'rgba(37,99,235,0.2)'}`,
        display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
        color: accent || 'var(--nodex-blue-light)',
      }}>
        {icon}
      </div>
      <div>
        <div style={{ fontSize: 22, fontWeight: 700, color: 'var(--nodex-text)', lineHeight: 1 }}>{value}</div>
        <div style={{ fontSize: 12, color: 'var(--nodex-muted)', marginTop: 4 }}>{label}</div>
      </div>
    </div>
  );
}

// ─── Profile Edit Modal ─────────────────────────────────────────────────────
function ProfileEditModal({ user, onClose, updateUserProfile, addNotification }: {
  user: NonNullable<ReturnType<typeof useAuth>['user']>;
  onClose: () => void;
  updateUserProfile: (data: { fullName: string; username: string }) => Promise<void>;
  addNotification: (t: 'success' | 'error' | 'info', m: string) => void;
}) {
  const [fullName, setFullName] = useState(user.fullName);
  const [username, setUsername] = useState(user.username);
  const [errors, setErrors] = useState<{ fullName?: string; username?: string }>({});
  const [saving, setSaving] = useState(false);

  const validate = () => {
    const e: typeof errors = {};
    if (!fullName.trim()) e.fullName = 'Full name is required.';
    if (!username.trim()) e.username = 'Username is required.';
    else if (!/^[a-zA-Z0-9_]{3,20}$/.test(username.trim())) e.username = 'Username: 3–20 chars, letters/numbers/underscores only.';
    return e;
  };

  const handleSave = async () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    setSaving(true);
    try {
      await updateUserProfile({ fullName: fullName.trim(), username: username.trim() });
      onClose();
    } catch (err: unknown) {
      addNotification('error', (err as Error).message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal title="Edit Profile" icon={<Edit3 size={18} />} onClose={onClose}>
      <div style={{ padding: '20px 24px' }}>
        {/* Avatar preview */}
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 24 }}>
          <div style={{
            width: 72, height: 72, borderRadius: '50%',
            background: 'linear-gradient(135deg, var(--nodex-blue) 0%, #6366f1 100%)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 26, fontWeight: 800, color: '#fff',
            border: '3px solid rgba(255,255,255,0.1)',
            boxShadow: '0 0 24px rgba(37,99,235,0.3)',
          }}>
            {fullName.trim().split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || '?'}
          </div>
        </div>

        <div style={{ marginBottom: 16 }}>
          <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--nodex-muted)', display: 'block', marginBottom: 6 }}>Full Name</label>
          <input
            type="text"
            value={fullName}
            onChange={e => { setFullName(e.target.value); setErrors(prev => ({ ...prev, fullName: undefined })); }}
            placeholder="Your full name"
            style={{
              width: '100%', background: 'var(--nodex-surface)',
              border: `1.5px solid ${errors.fullName ? 'var(--nodex-error)' : 'var(--nodex-border)'}`,
              borderRadius: 10, padding: '12px 16px', color: 'var(--nodex-text)', fontSize: 15,
              outline: 'none', boxSizing: 'border-box', transition: 'border-color 0.2s',
            }}
            onFocus={e => { if (!errors.fullName) e.target.style.borderColor = 'var(--nodex-blue)'; }}
            onBlur={e => { if (!errors.fullName) e.target.style.borderColor = 'var(--nodex-border)'; }}
          />
          {errors.fullName && <div className="nx-error-msg" style={{ marginTop: 5 }}><AlertCircle size={12} /> {errors.fullName}</div>}
        </div>

        <div style={{ marginBottom: 8 }}>
          <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--nodex-muted)', display: 'block', marginBottom: 6 }}>Username</label>
          <div style={{ position: 'relative' }}>
            <span style={{
              position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)',
              color: 'var(--nodex-muted)', fontSize: 15, pointerEvents: 'none',
            }}>@</span>
            <input
              type="text"
              value={username}
              onChange={e => { setUsername(e.target.value.toLowerCase()); setErrors(prev => ({ ...prev, username: undefined })); }}
              placeholder="yourhandle"
              style={{
                width: '100%', background: 'var(--nodex-surface)',
                border: `1.5px solid ${errors.username ? 'var(--nodex-error)' : 'var(--nodex-border)'}`,
                borderRadius: 10, padding: '12px 16px 12px 30px', color: 'var(--nodex-text)', fontSize: 15,
                outline: 'none', boxSizing: 'border-box', transition: 'border-color 0.2s',
              }}
              onFocus={e => { if (!errors.username) e.target.style.borderColor = 'var(--nodex-blue)'; }}
              onBlur={e => { if (!errors.username) e.target.style.borderColor = 'var(--nodex-border)'; }}
            />
          </div>
          {errors.username && <div className="nx-error-msg" style={{ marginTop: 5 }}><AlertCircle size={12} /> {errors.username}</div>}
        </div>

        <div style={{ background: 'rgba(37,99,235,0.07)', border: '1px solid rgba(37,99,235,0.15)', borderRadius: 8, padding: '10px 12px', marginBottom: 24 }}>
          <div style={{ fontSize: 12, color: 'var(--nodex-muted)' }}>
            <strong style={{ color: 'var(--nodex-blue-light)' }}>Note:</strong> Email address cannot be changed here. Contact support to update your email.
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          <button className="nx-btn nx-btn-primary" onClick={handleSave} disabled={saving}>
            {saving ? <><span className="nx-spinner" /> Saving...</> : <><CheckCircle size={16} /> Save Changes</>}
          </button>
          <button className="nx-btn nx-btn-secondary" style={{ width: 'auto', padding: '10px 20px' }} onClick={onClose}>Cancel</button>
        </div>
      </div>
    </Modal>
  );
}

// ─── Active Sessions Modal ──────────────────────────────────────────────────
function SessionsModal({ user, onClose }: {
  user: NonNullable<ReturnType<typeof useAuth>['user']>;
  onClose: () => void;
}) {
  const sessionStarted = new Date(user.lastLogin).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' });
  const browserInfo = (() => {
    const ua = navigator.userAgent;
    if (ua.includes('Chrome') && !ua.includes('Edg')) return 'Chrome';
    if (ua.includes('Firefox')) return 'Firefox';
    if (ua.includes('Safari') && !ua.includes('Chrome')) return 'Safari';
    if (ua.includes('Edg')) return 'Edge';
    return 'Browser';
  })();
  const osInfo = (() => {
    const ua = navigator.userAgent;
    if (ua.includes('Windows')) return 'Windows';
    if (ua.includes('Mac')) return 'macOS';
    if (ua.includes('Linux')) return 'Linux';
    if (ua.includes('Android')) return 'Android';
    if (ua.includes('iPhone') || ua.includes('iPad')) return 'iOS';
    return 'Unknown OS';
  })();

  return (
    <Modal title="Active Sessions" icon={<Monitor size={18} />} onClose={onClose}>
      <div style={{ padding: '20px 24px' }}>
        <div style={{ marginBottom: 16, fontSize: 13, color: 'var(--nodex-muted)' }}>
          Sessions where your Node.X account is currently signed in.
        </div>

        {/* Current session */}
        <div style={{
          borderRadius: 12, border: '1.5px solid rgba(37,99,235,0.3)',
          background: 'rgba(37,99,235,0.07)', padding: '16px 18px', marginBottom: 12,
        }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14 }}>
            <div style={{
              width: 40, height: 40, borderRadius: 10, flexShrink: 0,
              background: 'rgba(37,99,235,0.15)', border: '1px solid rgba(37,99,235,0.3)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: 'var(--nodex-blue-light)',
            }}>
              <Monitor size={18} />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--nodex-text)' }}>
                  {browserInfo} on {osInfo}
                </span>
                <span className="nx-badge nx-badge-green" style={{ fontSize: 10 }}>
                  <CheckCircle size={9} /> Current
                </span>
              </div>
              <div style={{ fontSize: 12, color: 'var(--nodex-muted)', lineHeight: 1.7 }}>
                <div><Clock size={11} style={{ display: 'inline', marginRight: 4 }} />Started: {sessionStarted}</div>
                <div><LogInIcon size={11} style={{ display: 'inline', marginRight: 4 }} />Account: {user.email}</div>
                <div style={{ fontFamily: 'monospace', marginTop: 2 }}>Session ID: {user.id.slice(0, 8)}…</div>
              </div>
            </div>
          </div>
        </div>

        {/* Info box */}
        <div style={{
          borderRadius: 10, padding: '12px 14px', marginBottom: 20,
          background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)',
          display: 'flex', alignItems: 'center', gap: 10,
        }}>
          <CheckCircle size={15} color="#10b981" />
          <span style={{ fontSize: 13, color: '#34d399' }}>
            Only 1 active session — your account looks secure.
          </span>
        </div>

        <div style={{ background: 'rgba(37,99,235,0.07)', border: '1px solid rgba(37,99,235,0.15)', borderRadius: 8, padding: '10px 12px', marginBottom: 20 }}>
          <div style={{ fontSize: 12, color: 'var(--nodex-muted)' }}>
            <strong style={{ color: 'var(--nodex-blue-light)' }}>Tip:</strong> Enable Firebase Cloud mode to track sessions across devices with real-time session management.
          </div>
        </div>

        <button className="nx-btn nx-btn-secondary" style={{ width: 'auto', padding: '10px 20px' }} onClick={onClose}>Close</button>
      </div>
    </Modal>
  );
}

function ProfileSection({ user, onEdit }: {
  user: NonNullable<ReturnType<typeof useAuth>['user']>;
  onEdit: () => void;
}) {
  const initials = user.fullName.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
  return (
    <div className="dashboard-card" style={{ background: 'linear-gradient(135deg, rgba(37,99,235,0.08), rgba(99,102,241,0.05))', position: 'relative', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', top: -40, right: -40, width: 120, height: 120, borderRadius: '50%', background: 'rgba(37,99,235,0.1)', filter: 'blur(40px)', pointerEvents: 'none' }} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
        <div style={{
          width: 64, height: 64, borderRadius: '50%',
          background: 'linear-gradient(135deg, var(--nodex-blue) 0%, #6366f1 100%)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 22, fontWeight: 800, color: '#fff', flexShrink: 0,
          border: '3px solid rgba(255,255,255,0.1)', boxShadow: '0 0 24px rgba(37,99,235,0.3)',
          cursor: 'pointer', transition: 'box-shadow 0.2s',
        }}
          onClick={onEdit}
          onMouseEnter={e => ((e.currentTarget as HTMLDivElement).style.boxShadow = '0 0 32px rgba(37,99,235,0.5)')}
          onMouseLeave={e => ((e.currentTarget as HTMLDivElement).style.boxShadow = '0 0 24px rgba(37,99,235,0.3)')}
          title="Edit profile"
        >
          {initials}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <h2 style={{ fontSize: 20, fontWeight: 700, margin: '0 0 4px', color: 'var(--nodex-text)' }}>{user.fullName}</h2>
            <button
              onClick={onEdit}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--nodex-muted)', padding: 4, borderRadius: 6, display: 'flex', marginBottom: 4, transition: 'color 0.2s' }}
              title="Edit profile"
              onMouseEnter={e => ((e.currentTarget as HTMLButtonElement).style.color = 'var(--nodex-blue-light)')}
              onMouseLeave={e => ((e.currentTarget as HTMLButtonElement).style.color = 'var(--nodex-muted)')}
            >
              <Edit3 size={15} />
            </button>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span style={{ color: 'var(--nodex-muted)', fontSize: 14 }}>@{user.username}</span>
            <span style={{ color: 'var(--nodex-muted)' }}>·</span>
            <span style={{ color: 'var(--nodex-muted)', fontSize: 13 }}>{user.email}</span>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {user.emailVerified
            ? <span className="nx-badge nx-badge-green"><CheckCircle size={11} /> Verified</span>
            : <span className="nx-badge nx-badge-yellow"><AlertCircle size={11} /> Unverified</span>}
          <span className="nx-badge nx-badge-blue"><Star size={11} /> Member</span>
        </div>
      </div>
      <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid var(--nodex-border)', display: 'flex', gap: 24, flexWrap: 'wrap' }}>
        <div style={{ fontSize: 12, color: 'var(--nodex-muted)' }}>
          <span style={{ fontWeight: 600, color: 'var(--nodex-text)' }}>Joined </span>
          {new Date(user.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
        </div>
        <div style={{ fontSize: 12, color: 'var(--nodex-muted)' }}>
          <span style={{ fontWeight: 600, color: 'var(--nodex-text)' }}>Last Login </span>
          {new Date(user.lastLogin).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' })}
        </div>
        <div style={{ fontSize: 12, color: 'var(--nodex-muted)' }}>
          <span style={{ fontWeight: 600, color: 'var(--nodex-text)' }}>User ID </span>
          {user.id.slice(0, 8)}…
        </div>
      </div>
    </div>
  );
}

// ─── Ecosystem app definitions ──────────────────────────────────────────────
const ECOSYSTEM_APPS = {
  drive: {
    name: 'Node.X Drive', icon: '🗂️', color: '#3b82f6',
    desc: 'Secure, end-to-end encrypted cloud storage. Access your files anywhere in the Node.X ecosystem.',
    features: ['10 GB free storage', 'End-to-end encryption', 'File sharing with Node.X users', 'Version history (30 days)', 'Desktop & mobile sync'],
    badge: 'New',
  },
  mail: {
    name: 'Node.X Mail', icon: '📬', color: '#10b981',
    desc: 'Private, encrypted email service. Zero data mining, full control over your inbox.',
    features: ['Encrypted inbox', 'Custom @nodex.app alias', 'Spam & phishing protection', 'Scheduled send', 'Priority inbox'],
    badge: undefined,
  },
  vault: {
    name: 'Node.X Vault', icon: '🔐', color: '#8b5cf6',
    desc: 'Password manager integrated with your Node.X identity. Autofill across all ecosystem apps.',
    features: ['Unlimited password storage', 'Biometric unlock', 'Secure password generator', 'Cross-device sync', '2FA code management'],
    badge: undefined,
  },
};

type EcosystemKey = keyof typeof ECOSYSTEM_APPS;
type ModalType = 'twofa' | 'notifications' | 'privacy' | 'profile-edit' | 'sessions' | 'audit' | EcosystemKey | null;

// ─── Main Dashboard ─────────────────────────────────────────────────────────
export default function Dashboard() {
  const { user, logout, navigate, addNotification, authMode, setAuthMode, updateUserProfile } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeModal, setActiveModal] = useState<ModalType>(null);
  const [showCloudModal, setShowCloudModal] = useState(false);
  const [settings, setSettings] = useState<UserSettings>(() =>
    user ? firestoreService.loadLocal(user.id) : firestoreService.loadLocal('__default')
  );

  // Sync settings from Cloud Firestore in real-time
  useEffect(() => {
    if (!user) return;

    let isMounted = true;
    firestoreService.loadSettings(user.id).then(cloudData => {
      if (isMounted) setSettings(cloudData);
    });

    const unsubscribe = firestoreService.subscribeSettings(user.id, updated => {
      if (isMounted) setSettings(updated);
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, [user]);

  const saveAndUpdate = useCallback((patch: Partial<UserSettings>) => {
    const updated = { ...settings, ...patch };
    setSettings(updated);
    if (user) {
      firestoreService.saveSettings(user.id, updated);
    }
  }, [settings, user]);

  if (!user) return null;

  const initials = user.fullName.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
  const connectedCount = Object.values(settings.ecosystem).filter(Boolean).length;

  const handleWelcome = () => {
    confetti({ particleCount: 120, spread: 80, origin: { y: 0.6 }, colors: ['#3b82f6', '#6366f1', '#fff', '#a5b4fc'] });
  };

  // Setting row click handlers
  const settingItems = [
    {
      icon: <Lock size={16} />, label: 'Change Password', desc: 'Last changed today',
      color: 'var(--nodex-blue-light)',
      onClick: () => navigate('forgot-password'),
      badge: null,
    },
    {
      icon: <Shield size={16} />, label: 'Two-Factor Auth',
      desc: settings.twoFA.enabled ? '2FA enabled — your account is protected' : 'Not enabled — click to set up',
      color: '#10b981',
      onClick: () => setActiveModal('twofa'),
      badge: settings.twoFA.enabled
        ? <span className="nx-badge nx-badge-green" style={{ fontSize: 10 }}><CheckCircle size={10} /> On</span>
        : <span className="nx-badge nx-badge-yellow" style={{ fontSize: 10 }}><AlertTriangle size={10} /> Off</span>,
    },
    {
      icon: <Bell size={16} />, label: 'Notifications',
      desc: `${Object.values(settings.notifications).filter(Boolean).length} channels active`,
      color: '#f59e0b',
      onClick: () => setActiveModal('notifications'),
      badge: null,
    },
    {
      icon: <Globe size={16} />, label: 'Privacy Controls',
      desc: `${settings.privacy.activityTracking ? 'Tracking on' : 'Tracking off'} · ${settings.privacy.dataRetentionDays}d retention`,
      color: '#6366f1',
      onClick: () => setActiveModal('privacy'),
      badge: null,
    },
    {
      icon: <Shield size={16} />, label: 'Security & Audit Logs',
      desc: 'View real-time login timeline, IPs, and device locations',
      color: '#06b6d4',
      onClick: () => setActiveModal('audit'),
      badge: <span className="nx-badge nx-badge-blue" style={{ fontSize: 10 }}>Live</span>,
    },
  ];

  return (
    <div className="dashboard-bg">
      {/* ── Nav ── */}
      <nav className="dashboard-nav">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <NodeXLogo size={28} />
          <span style={{ fontSize: 18, fontWeight: 800, letterSpacing: '-0.02em', background: 'linear-gradient(135deg, #fff 0%, #94a3b8 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Node<span style={{ background: 'linear-gradient(135deg, #3b82f6, #6366f1)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>.X</span>
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {/* Theme Switcher Toggle */}
          <ThemeToggle />

          {/* Cloud Auth Architecture Engine Trigger */}
          <button
            type="button"
            onClick={() => setShowCloudModal(true)}
            style={{
              background: authMode === 'firebase' ? 'rgba(245,158,11,0.1)' : 'rgba(37,99,235,0.1)',
              border: `1px solid ${authMode === 'firebase' ? 'rgba(245,158,11,0.3)' : 'rgba(37,99,235,0.3)'}`,
              borderRadius: 20,
              padding: '5px 12px',
              color: authMode === 'firebase' ? '#fbbf24' : 'var(--nodex-blue-light)',
              fontSize: 12,
              fontWeight: 700,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              transition: 'all 0.2s',
            }}
          >
            {authMode === 'firebase' ? <Flame size={13} color="#f59e0b" /> : <ShieldCheck size={13} />}
            <span>Engine: {authMode === 'firebase' ? 'Firebase Cloud' : 'WebCrypto'}</span>
          </button>

          <div style={{ position: 'relative' }}>
            <button
              onClick={() => setMenuOpen(m => !m)}
              style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8, padding: '6px 10px', borderRadius: 10, transition: 'background 0.2s' }}
              onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.05)')}
              onMouseLeave={e => (e.currentTarget.style.background = 'none')}
            >
              <div className="nx-avatar" style={{ width: 32, height: 32, fontSize: 12 }}>{initials}</div>
            </button>

            {menuOpen && (
              <div style={{
                position: 'absolute', right: 0, top: 'calc(100% + 8px)', width: 210,
                background: 'var(--nodex-card)', border: '1px solid var(--nodex-border)',
                borderRadius: 12, boxShadow: '0 20px 60px rgba(0,0,0,0.5)', zIndex: 50, overflow: 'hidden',
                animation: 'fadeIn 0.15s ease',
              }}>
                <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--nodex-border)' }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--nodex-text)' }}>{user.fullName}</div>
                  <div style={{ fontSize: 11, color: 'var(--nodex-muted)', marginTop: 2 }}>@{user.username}</div>
                </div>
                {[
                  { icon: <User size={15} />, label: 'Profile', action: () => { setActiveModal('profile-edit'); setMenuOpen(false); } },
                  { icon: <Shield size={15} />, label: '2FA Settings', action: () => { setActiveModal('twofa'); setMenuOpen(false); } },
                  { icon: <Bell size={15} />, label: 'Notifications', action: () => { setActiveModal('notifications'); setMenuOpen(false); } },
                  { icon: <Globe size={15} />, label: 'Privacy', action: () => { setActiveModal('privacy'); setMenuOpen(false); } },
                  { icon: <Shield size={15} />, label: 'Security Audit Logs', action: () => { setActiveModal('audit'); setMenuOpen(false); } },
                  { icon: <Monitor size={15} />, label: 'Active Sessions', action: () => { setActiveModal('sessions'); setMenuOpen(false); } },
                  { icon: <Settings size={15} />, label: 'Cloud Config', action: () => { setShowCloudModal(true); setMenuOpen(false); } },
                ].map(item => (
                  <button key={item.label} onClick={() => { item.action(); setMenuOpen(false); }} style={{
                    width: '100%', background: 'none', border: 'none', cursor: 'pointer',
                    padding: '10px 16px', display: 'flex', alignItems: 'center', gap: 10,
                    fontSize: 14, color: 'var(--nodex-muted)', transition: 'background 0.15s', textAlign: 'left',
                  }}
                    onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.04)')}
                    onMouseLeave={e => (e.currentTarget.style.background = 'none')}>
                    {item.icon} {item.label}
                  </button>
                ))}
                <div style={{ borderTop: '1px solid var(--nodex-border)' }}>
                  <button onClick={() => { setMenuOpen(false); logout(); }} style={{
                    width: '100%', background: 'none', border: 'none', cursor: 'pointer',
                    padding: '10px 16px', display: 'flex', alignItems: 'center', gap: 10,
                    fontSize: 14, color: 'var(--nodex-error)', transition: 'background 0.15s', textAlign: 'left',
                  }}
                    onMouseEnter={e => (e.currentTarget.style.background = 'rgba(239,68,68,0.06)')}
                    onMouseLeave={e => (e.currentTarget.style.background = 'none')}>
                    <LogOut size={15} /> Sign Out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* ── Content ── */}
      <div className="dashboard-content">
        {/* Welcome banner */}
        <div style={{
          marginBottom: 32, padding: '24px 28px',
          background: 'linear-gradient(135deg, rgba(37,99,235,0.15) 0%, rgba(99,102,241,0.08) 100%)',
          border: '1px solid rgba(37,99,235,0.2)', borderRadius: 16,
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16,
        }}>
          <div>
            <h1 style={{ fontSize: 24, fontWeight: 800, margin: '0 0 6px', color: 'var(--nodex-text)' }}>
              Welcome back, {user.fullName.split(' ')[0]}! 👋
            </h1>
            <p style={{ color: 'var(--nodex-muted)', fontSize: 14, margin: 0 }}>
              Your Node.X identity is active and secured.
            </p>
          </div>
          <button className="nx-btn nx-btn-primary" style={{ width: 'auto', padding: '10px 20px' }} onClick={handleWelcome}>
            <Zap size={16} /> Celebrate!
          </button>
        </div>

        {/* Profile */}
        <div style={{ marginBottom: 24 }}><ProfileSection user={user} onEdit={() => setActiveModal('profile-edit')} /></div>

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 12, marginBottom: 24 }}>
          <StatCard icon={<Shield size={20} />} label="Security Score" value={settings.twoFA.enabled ? '99%' : '72%'} accent="#10b981" onClick={() => setActiveModal('twofa')} />
          <StatCard icon={<Activity size={20} />} label="Active Sessions" value="1" onClick={() => setActiveModal('sessions')} />
          <StatCard icon={<Layers size={20} />} label="Ecosystem Apps" value={`${connectedCount}/3`} accent="#6366f1" />
          <StatCard icon={<Star size={20} />} label="Days Active" value={String(Math.max(1, Math.floor((Date.now() - new Date(user.createdAt).getTime()) / 86400000) + 1))} accent="#f59e0b" />
        </div>

        {/* Two-column */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 20, marginBottom: 24 }}>

          {/* Ecosystem */}
          <div>
            <h3 style={{ fontSize: 15, fontWeight: 600, color: 'var(--nodex-text)', margin: '0 0 12px', display: 'flex', alignItems: 'center', gap: 8 }}>
              Node.X Ecosystem
              <span className="nx-badge nx-badge-blue" style={{ fontSize: 10 }}>{connectedCount} connected</span>
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {(Object.entries(ECOSYSTEM_APPS) as [EcosystemKey, typeof ECOSYSTEM_APPS[EcosystemKey]][]).map(([key, app]) => {
                const connected = settings.ecosystem[key];
                return (
                  <div
                    key={key}
                    className="dashboard-card"
                    style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 14, transition: 'all 0.2s', border: connected ? `1px solid ${app.color}30` : '1px solid var(--nodex-border)' }}
                    onClick={() => setActiveModal(key)}
                    onMouseEnter={e => (e.currentTarget.style.borderColor = app.color + '50')}
                    onMouseLeave={e => (e.currentTarget.style.borderColor = connected ? app.color + '30' : 'var(--nodex-border)')}
                  >
                    <div style={{
                      width: 42, height: 42, borderRadius: 10, fontSize: 20,
                      display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                      background: connected ? `${app.color}18` : 'rgba(255,255,255,0.05)',
                      border: `1px solid ${connected ? app.color + '30' : 'transparent'}`,
                    }}>
                      {app.icon}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span style={{ fontWeight: 600, fontSize: 14, color: 'var(--nodex-text)' }}>{app.name}</span>
                        {app.badge && <span className="nx-badge nx-badge-blue" style={{ fontSize: 10 }}>{app.badge}</span>}
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--nodex-muted)', marginTop: 2 }}>
                        {connected ? <span style={{ color: app.color, fontWeight: 500 }}>✓ Connected</span> : app.desc.split('.')[0]}
                      </div>
                    </div>
                    {connected
                      ? <CheckCircle size={15} color={app.color} />
                      : <ExternalLink size={14} color="var(--nodex-muted)" />}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Account Settings */}
          <div>
            <h3 style={{ fontSize: 15, fontWeight: 600, color: 'var(--nodex-text)', margin: '0 0 12px' }}>Account Settings</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {settingItems.map(item => (
                <div
                  key={item.label}
                  className="dashboard-card"
                  style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 12, padding: '14px 16px' }}
                  onClick={item.onClick}
                  onMouseEnter={e => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.12)')}
                  onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--nodex-border)')}
                >
                  <div style={{
                    width: 36, height: 36, borderRadius: 10, flexShrink: 0,
                    background: `${item.color}18`, border: `1px solid ${item.color}25`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', color: item.color,
                  }}>
                    {item.icon}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--nodex-text)' }}>{item.label}</div>
                    <div style={{ fontSize: 12, color: 'var(--nodex-muted)', marginTop: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.desc}</div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    {item.badge}
                    <ChevronRight size={15} color="var(--nodex-muted)" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div style={{ textAlign: 'center', paddingTop: 20, borderTop: '1px solid var(--nodex-border)' }}>
          <p style={{ fontSize: 13, color: 'var(--nodex-muted)', margin: 0 }}>
            Node.X · One Identity. Infinite Possibilities. ·{' '}
            <span className="nx-link" style={{ cursor: 'pointer' }} onClick={() => setActiveModal('privacy')}>Privacy</span>
            {' '}·{' '}
            <span className="nx-link" style={{ cursor: 'pointer' }}>Terms</span>
          </p>
        </div>
      </div>

      {/* Overlay */}
      {menuOpen && <div style={{ position: 'fixed', inset: 0, zIndex: 40 }} onClick={() => setMenuOpen(false)} />}

      {/* ── Modals ── */}
      {activeModal === 'twofa' && (
        <TwoFAModal
          settings={settings.twoFA}
          onSave={s => saveAndUpdate({ twoFA: s })}
          onClose={() => setActiveModal(null)}
          addNotification={addNotification}
        />
      )}
      {activeModal === 'notifications' && (
        <NotificationsModal
          settings={settings.notifications}
          onSave={s => saveAndUpdate({ notifications: s })}
          onClose={() => setActiveModal(null)}
          addNotification={addNotification}
        />
      )}
      {activeModal === 'privacy' && (
        <PrivacyModal
          settings={settings.privacy}
          onSave={s => saveAndUpdate({ privacy: s })}
          onClose={() => setActiveModal(null)}
          addNotification={addNotification}
        />
      )}
      {(activeModal === 'drive' || activeModal === 'mail' || activeModal === 'vault') && (
        <EcosystemModal
          app={ECOSYSTEM_APPS[activeModal]}
          appKey={activeModal}
          user={user}
          connected={settings.ecosystem[activeModal]}
          onConnect={() => {
            saveAndUpdate({ ecosystem: { ...settings.ecosystem, [activeModal!]: true } });
            addNotification('success', `${ECOSYSTEM_APPS[activeModal as EcosystemKey].name} connected and ready!`);
          }}
          onDisconnect={() => {
            saveAndUpdate({ ecosystem: { ...settings.ecosystem, [activeModal!]: false } });
            addNotification('info', `${ECOSYSTEM_APPS[activeModal as EcosystemKey].name} disconnected.`);
          }}
          onClose={() => setActiveModal(null)}
        />
      )}
      {activeModal === 'profile-edit' && (
        <ProfileEditModal
          user={user}
          onClose={() => setActiveModal(null)}
          updateUserProfile={updateUserProfile}
          addNotification={addNotification}
        />
      )}
      {activeModal === 'sessions' && (
        <SessionsModal
          user={user}
          onClose={() => setActiveModal(null)}
        />
      )}
      {activeModal === 'audit' && (
        <SecurityAuditModal
          userId={user.id}
          onClose={() => setActiveModal(null)}
        />
      )}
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
