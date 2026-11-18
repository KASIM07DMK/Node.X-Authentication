import { useState } from 'react';
import { Flame, CheckCircle, Trash2, ShieldCheck, X } from 'lucide-react';
import {
  getStoredFirebaseConfig,
  saveStoredFirebaseConfig,
  clearStoredFirebaseConfig,
  getActiveAuthMode,
  setActiveAuthMode,
} from '../services/firebaseAuthService';
import type { FirebaseCustomConfig } from '../services/firebaseAuthService';

interface CloudConfigModalProps {
  onClose: () => void;
  onConfigChanged: (mode: 'firebase' | 'local') => void;
  addNotification: (type: 'success' | 'error' | 'info', message: string) => void;
}

export default function CloudConfigModal({
  onClose,
  onConfigChanged,
  addNotification,
}: CloudConfigModalProps) {
  const currentConfig = getStoredFirebaseConfig();
  const currentMode = getActiveAuthMode();

  const [apiKey, setApiKey] = useState(currentConfig?.apiKey || '');
  const [projectId, setProjectId] = useState(currentConfig?.projectId || '');
  const [authDomain, setAuthDomain] = useState(currentConfig?.authDomain || '');
  const [appId, setAppId] = useState(currentConfig?.appId || '');
  const [mode, setMode] = useState<'firebase' | 'local'>(currentMode);
  const [jsonInput, setJsonInput] = useState('');
  const [showJsonMode, setShowJsonMode] = useState(false);

  const handleParseJson = () => {
    try {
      const parsed = JSON.parse(jsonInput);
      if (parsed.apiKey) setApiKey(parsed.apiKey);
      if (parsed.projectId) setProjectId(parsed.projectId);
      if (parsed.authDomain) setAuthDomain(parsed.authDomain);
      if (parsed.appId) setAppId(parsed.appId);
      addNotification('success', 'Firebase configuration parsed from JSON!');
      setShowJsonMode(false);
    } catch {
      addNotification('error', 'Invalid JSON snippet. Please check formatting.');
    }
  };

  const handleSave = () => {
    if (!apiKey.trim() || !projectId.trim()) {
      addNotification('error', 'API Key and Project ID are required for real-time Firebase Auth.');
      return;
    }

    const newConfig: FirebaseCustomConfig = {
      apiKey: apiKey.trim(),
      projectId: projectId.trim(),
      authDomain: authDomain.trim() || `${projectId.trim()}.firebaseapp.com`,
      appId: appId.trim() || undefined,
    };

    saveStoredFirebaseConfig(newConfig);
    setActiveAuthMode('firebase');
    setMode('firebase');
    onConfigChanged('firebase');
    addNotification('success', 'Real-time Firebase Cloud Auth activated successfully!');
    onClose();
  };

  const handleClear = () => {
    clearStoredFirebaseConfig();
    setActiveAuthMode('local');
    setMode('local');
    setApiKey('');
    setProjectId('');
    setAuthDomain('');
    setAppId('');
    onConfigChanged('local');
    addNotification('info', 'Switched back to Enterprise WebCrypto Local Engine.');
    onClose();
  };

  const handleToggleMode = (newMode: 'firebase' | 'local') => {
    if (newMode === 'firebase' && (!apiKey.trim() || !projectId.trim())) {
      addNotification('error', 'Please provide Firebase API Key & Project ID before enabling Cloud mode.');
      return;
    }
    setActiveAuthMode(newMode);
    setMode(newMode);
    onConfigChanged(newMode);
    addNotification('success', `Active auth mode set to ${newMode === 'firebase' ? 'Firebase Cloud' : 'WebCrypto Engine'}.`);
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1100,
        background: 'rgba(0,0,0,0.8)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        style={{
          background: 'var(--nodex-card)',
          border: '1px solid var(--nodex-border)',
          borderRadius: 20,
          width: '100%',
          maxWidth: 520,
          boxShadow: '0 40px 100px rgba(0,0,0,0.6)',
          animation: 'slideUp 0.25s cubic-bezier(0.16,1,0.3,1)',
          maxHeight: '92vh',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: '20px 24px',
            borderBottom: '1px solid var(--nodex-border)',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
          }}
        >
          <div
            style={{
              width: 40,
              height: 40,
              borderRadius: 12,
              background: 'rgba(245, 158, 11, 0.15)',
              border: '1px solid rgba(245, 158, 11, 0.3)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#f59e0b',
            }}
          >
            <Flame size={22} />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--nodex-text)' }}>
              Authentication Engine Architecture
            </div>
            <div style={{ fontSize: 12, color: 'var(--nodex-muted)' }}>
              Toggle between Real Cloud Firebase or WebCrypto Engine
            </div>
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'rgba(255,255,255,0.05)',
              border: '1px solid var(--nodex-border)',
              borderRadius: 8,
              cursor: 'pointer',
              color: 'var(--nodex-muted)',
              width: 32,
              height: 32,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <X size={16} />
          </button>
        </div>

        {/* Content */}
        <div style={{ padding: '20px 24px', overflowY: 'auto', flex: 1 }}>
          {/* Active Mode Banner */}
          <div
            style={{
              borderRadius: 12,
              padding: '14px 16px',
              marginBottom: 20,
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              background: mode === 'firebase' ? 'rgba(245, 158, 11, 0.12)' : 'rgba(37, 99, 235, 0.12)',
              border: `1px solid ${mode === 'firebase' ? 'rgba(245, 158, 11, 0.3)' : 'rgba(37, 99, 235, 0.3)'}`,
            }}
          >
            {mode === 'firebase' ? (
              <Flame size={20} color="#f59e0b" />
            ) : (
              <ShieldCheck size={20} color="var(--nodex-blue-light)" />
            )}
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--nodex-text)' }}>
                Active: {mode === 'firebase' ? 'Live Google Firebase Cloud' : 'Zero-Dependency WebCrypto Native Engine'}
              </div>
              <div style={{ fontSize: 12, color: 'var(--nodex-muted)', marginTop: 2 }}>
                {mode === 'firebase'
                  ? 'Real-time cloud authentication, real emails, and official Google Auth popups.'
                  : 'SHA-256 salted tokens running in browser memory with zero external setup needed.'}
              </div>
            </div>
          </div>

          {/* Mode Switcher */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 20 }}>
            <button
              type="button"
              onClick={() => handleToggleMode('local')}
              style={{
                padding: '12px 14px',
                borderRadius: 10,
                border: `1.5px solid ${mode === 'local' ? 'var(--nodex-blue)' : 'var(--nodex-border)'}`,
                background: mode === 'local' ? 'rgba(37,99,235,0.1)' : 'var(--nodex-surface)',
                color: mode === 'local' ? 'var(--nodex-blue-light)' : 'var(--nodex-text)',
                cursor: 'pointer',
                textAlign: 'left',
                display: 'flex',
                flexDirection: 'column',
                gap: 4,
              }}
            >
              <span style={{ fontSize: 13, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>
                <ShieldCheck size={14} /> Local Engine
              </span>
              <span style={{ fontSize: 11, color: 'var(--nodex-muted)' }}>
                Safe, zero-friction, instant demo
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleToggleMode('firebase')}
              style={{
                padding: '12px 14px',
                borderRadius: 10,
                border: `1.5px solid ${mode === 'firebase' ? '#f59e0b' : 'var(--nodex-border)'}`,
                background: mode === 'firebase' ? 'rgba(245,158,11,0.1)' : 'var(--nodex-surface)',
                color: mode === 'firebase' ? '#fbbf24' : 'var(--nodex-text)',
                cursor: 'pointer',
                textAlign: 'left',
                display: 'flex',
                flexDirection: 'column',
                gap: 4,
              }}
            >
              <span style={{ fontSize: 13, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>
                <Flame size={14} /> Firebase Cloud
              </span>
              <span style={{ fontSize: 11, color: 'var(--nodex-muted)' }}>
                100% production real-time
              </span>
            </button>
          </div>

          {/* Firebase Configuration Form */}
          <div style={{ borderTop: '1px solid var(--nodex-border)', paddingTop: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--nodex-text)' }}>
                Firebase Project Credentials
              </span>
              <button
                type="button"
                onClick={() => setShowJsonMode(!showJsonMode)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--nodex-blue-light)',
                  fontSize: 12,
                  cursor: 'pointer',
                  fontWeight: 600,
                }}
              >
                {showJsonMode ? 'Switch to fields' : 'Paste firebaseConfig JSON'}
              </button>
            </div>

            {showJsonMode ? (
              <div style={{ marginBottom: 16 }}>
                <textarea
                  rows={5}
                  value={jsonInput}
                  onChange={(e) => setJsonInput(e.target.value)}
                  placeholder={`{\n  "apiKey": "AIzaSy...",\n  "authDomain": "myproject.firebaseapp.com",\n  "projectId": "myproject-12345"\n}`}
                  style={{
                    width: '100%',
                    background: 'var(--nodex-surface)',
                    border: '1px solid var(--nodex-border)',
                    borderRadius: 10,
                    padding: 12,
                    color: 'var(--nodex-text)',
                    fontFamily: 'monospace',
                    fontSize: 12,
                    outline: 'none',
                    boxSizing: 'border-box',
                  }}
                />
                <button
                  type="button"
                  onClick={handleParseJson}
                  className="nx-btn nx-btn-secondary"
                  style={{ marginTop: 8, fontSize: 12, padding: '8px 12px' }}
                >
                  Apply JSON Credentials
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 16 }}>
                <div>
                  <label style={{ fontSize: 12, color: 'var(--nodex-muted)', display: 'block', marginBottom: 4 }}>
                    API Key *
                  </label>
                  <input
                    type="text"
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    placeholder="AIzaSyA889x..."
                    className="nx-input"
                    style={{ fontSize: 13, padding: '10px 14px' }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: 12, color: 'var(--nodex-muted)', display: 'block', marginBottom: 4 }}>
                    Project ID *
                  </label>
                  <input
                    type="text"
                    value={projectId}
                    onChange={(e) => setProjectId(e.target.value)}
                    placeholder="nodex-prod-identity"
                    className="nx-input"
                    style={{ fontSize: 13, padding: '10px 14px' }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: 12, color: 'var(--nodex-muted)', display: 'block', marginBottom: 4 }}>
                    Auth Domain (optional)
                  </label>
                  <input
                    type="text"
                    value={authDomain}
                    onChange={(e) => setAuthDomain(e.target.value)}
                    placeholder="nodex-prod-identity.firebaseapp.com"
                    className="nx-input"
                    style={{ fontSize: 13, padding: '10px 14px' }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: 12, color: 'var(--nodex-muted)', display: 'block', marginBottom: 4 }}>
                    App ID (optional)
                  </label>
                  <input
                    type="text"
                    value={appId}
                    onChange={(e) => setAppId(e.target.value)}
                    placeholder="1:1234567890:web:abcdef..."
                    className="nx-input"
                    style={{ fontSize: 13, padding: '10px 14px' }}
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div
          style={{
            padding: '16px 24px',
            borderTop: '1px solid var(--nodex-border)',
            display: 'flex',
            gap: 10,
            background: 'var(--nodex-card)',
          }}
        >
          <button
            type="button"
            onClick={handleSave}
            className="nx-btn nx-btn-primary"
            style={{ flex: 1, fontSize: 14 }}
          >
            <CheckCircle size={16} /> Save & Activate Cloud
          </button>
          {currentConfig && (
            <button
              type="button"
              onClick={handleClear}
              className="nx-btn nx-btn-secondary"
              style={{
                color: 'var(--nodex-error)',
                borderColor: 'rgba(239,68,68,0.3)',
                width: 'auto',
                padding: '10px 16px',
              }}
              title="Reset to local engine"
            >
              <Trash2 size={15} />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="nx-btn nx-btn-secondary"
            style={{ width: 'auto', padding: '10px 16px' }}
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
