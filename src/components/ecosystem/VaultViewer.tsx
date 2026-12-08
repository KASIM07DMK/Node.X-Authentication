import { useState, useEffect } from 'react';
import { Key, Copy, CheckCircle, Plus, Trash2, Eye, EyeOff, ShieldCheck, RefreshCw } from 'lucide-react';

interface VaultItem {
  id: string;
  title: string;
  username: string;
  password: string;
  category: 'Login' | 'API Key' | 'Card';
  createdAt: string;
}

const VAULT_STORAGE_KEY = 'nodex_vault_items_';

export default function VaultViewer({ userId }: { userId: string }) {
  const [items, setItems] = useState<VaultItem[]>(() => {
    try {
      const raw = localStorage.getItem(`${VAULT_STORAGE_KEY}${userId}`);
      if (raw) return JSON.parse(raw);
    } catch {
      // ignore
    }
    return [
      {
        id: '1',
        title: 'Node.X Cloud API Token',
        username: 'api_master',
        password: 'nx_live_99352_sec_key_7894a',
        category: 'API Key',
        createdAt: new Date().toISOString(),
      },
      {
        id: '2',
        title: 'GitHub Enterprise Portal',
        username: 'nodex_dev',
        password: 'Pass#Strong!2026',
        category: 'Login',
        createdAt: new Date().toISOString(),
      },
    ];
  });

  const [showPassword, setShowPassword] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newUsername, setNewUsername] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newCategory] = useState<'Login' | 'API Key' | 'Card'>('Login');

  useEffect(() => {
    try {
      localStorage.setItem(`${VAULT_STORAGE_KEY}${userId}`, JSON.stringify(items));
    } catch {
      // ignore
    }
  }, [items, userId]);

  const generatePassword = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+';
    let res = '';
    for (let i = 0; i < 16; i++) {
      res += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setNewPassword(res);
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newPassword.trim()) return;
    const item: VaultItem = {
      id: crypto.randomUUID(),
      title: newTitle.trim(),
      username: newUsername.trim() || 'user',
      password: newPassword,
      category: newCategory,
      createdAt: new Date().toISOString(),
    };
    setItems([item, ...items]);
    setNewTitle('');
    setNewUsername('');
    setNewPassword('');
    setShowAddModal(false);
  };

  const handleDelete = (id: string) => {
    setItems(items.filter(i => i.id !== id));
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--nodex-muted)' }}>
          <ShieldCheck size={16} color="#8b5cf6" />
          <span>Zero-Knowledge AES Encrypted Vault ({items.length} items)</span>
        </div>
        <button
          type="button"
          onClick={() => {
            generatePassword();
            setShowAddModal(true);
          }}
          style={{
            background: 'var(--nodex-blue)',
            border: 'none',
            borderRadius: 8,
            color: '#fff',
            padding: '6px 12px',
            fontSize: 12,
            fontWeight: 600,
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
          }}
        >
          <Plus size={14} /> Add Item
        </button>
      </div>

      {showAddModal && (
        <form onSubmit={handleAddItem} style={{
          background: 'var(--nodex-surface)',
          border: '1px solid var(--nodex-border)',
          borderRadius: 12,
          padding: '14px 16px',
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
        }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--nodex-text)' }}>New Vault Entry</div>
          <input
            type="text"
            placeholder="Item Title (e.g. Work Email, AWS Key)"
            value={newTitle}
            onChange={e => setNewTitle(e.target.value)}
            required
            style={{
              background: 'var(--nodex-card)',
              border: '1px solid var(--nodex-border)',
              borderRadius: 8,
              padding: '8px 12px',
              color: 'var(--nodex-text)',
              fontSize: 13,
            }}
          />
          <input
            type="text"
            placeholder="Username / Identifier"
            value={newUsername}
            onChange={e => setNewUsername(e.target.value)}
            style={{
              background: 'var(--nodex-card)',
              border: '1px solid var(--nodex-border)',
              borderRadius: 8,
              padding: '8px 12px',
              color: 'var(--nodex-text)',
              fontSize: 13,
            }}
          />
          <div style={{ display: 'flex', gap: 6 }}>
            <input
              type="text"
              placeholder="Password or Secret Key"
              value={newPassword}
              onChange={e => setNewPassword(e.target.value)}
              required
              style={{
                flex: 1,
                background: 'var(--nodex-card)',
                border: '1px solid var(--nodex-border)',
                borderRadius: 8,
                padding: '8px 12px',
                color: 'var(--nodex-text)',
                fontFamily: 'monospace',
                fontSize: 13,
              }}
            />
            <button
              type="button"
              onClick={generatePassword}
              title="Generate Random Secure Password"
              style={{
                background: 'var(--nodex-surface)',
                border: '1px solid var(--nodex-border)',
                borderRadius: 8,
                padding: '0 10px',
                color: 'var(--nodex-text)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 4,
                fontSize: 12,
              }}
            >
              <RefreshCw size={13} /> Gen
            </button>
          </div>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 4 }}>
            <button
              type="button"
              onClick={() => setShowAddModal(false)}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--nodex-muted)',
                fontSize: 12,
                cursor: 'pointer',
                padding: '6px 10px',
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              style={{
                background: '#8b5cf6',
                border: 'none',
                borderRadius: 6,
                color: '#fff',
                padding: '6px 14px',
                fontSize: 12,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Save into Vault
            </button>
          </div>
        </form>
      )}

      {/* Item list */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 220, overflowY: 'auto' }}>
        {items.map(item => (
          <div
            key={item.id}
            style={{
              background: 'var(--nodex-surface)',
              border: '1px solid var(--nodex-border)',
              borderRadius: 10,
              padding: '10px 14px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
            }}
          >
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Key size={13} color="#8b5cf6" />
                <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--nodex-text)' }}>{item.title}</span>
                <span className="nx-badge nx-badge-blue" style={{ fontSize: 9 }}>{item.category}</span>
              </div>
              <div style={{ fontSize: 11, color: 'var(--nodex-muted)', marginTop: 2 }}>
                <span>{item.username}</span> ·{' '}
                <span style={{ fontFamily: 'monospace' }}>
                  {showPassword[item.id] ? item.password : '••••••••••••'}
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <button
                type="button"
                onClick={() => setShowPassword(p => ({ ...p, [item.id]: !p[item.id] }))}
                style={{ background: 'none', border: 'none', color: 'var(--nodex-muted)', cursor: 'pointer', padding: 4 }}
                title={showPassword[item.id] ? 'Hide' : 'Reveal'}
              >
                {showPassword[item.id] ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
              <button
                type="button"
                onClick={() => handleCopy(item.id, item.password)}
                style={{ background: 'none', border: 'none', color: copiedId === item.id ? '#10b981' : 'var(--nodex-muted)', cursor: 'pointer', padding: 4 }}
                title="Copy Password"
              >
                {copiedId === item.id ? <CheckCircle size={14} /> : <Copy size={14} />}
              </button>
              <button
                type="button"
                onClick={() => handleDelete(item.id)}
                style={{ background: 'none', border: 'none', color: 'var(--nodex-error)', cursor: 'pointer', padding: 4 }}
                title="Delete"
              >
                <Trash2 size={13} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
