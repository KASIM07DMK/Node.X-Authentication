import { useState } from 'react';
import { Shield, MapPin, Monitor, CheckCircle, AlertTriangle, AlertOctagon, Filter, Clock } from 'lucide-react';
import { auditService } from '../services/auditService';
import type { SecurityAuditLog } from '../services/auditService';

export default function SecurityAuditModal({ userId, onClose }: { userId: string; onClose: () => void }) {
  const [logs] = useState<SecurityAuditLog[]>(() => auditService.getLogs(userId));
  const [filter, setFilter] = useState<'all' | 'login' | 'security'>('all');

  const filteredLogs = logs.filter(log => {
    if (filter === 'all') return true;
    if (filter === 'login') return log.action === 'login' || log.action === 'logout';
    if (filter === 'security') return log.action.includes('2fa') || log.action.includes('password');
    return true;
  });

  const getStatusBadge = (status: SecurityAuditLog['status']) => {
    switch (status) {
      case 'success':
        return (
          <span className="nx-badge nx-badge-green" style={{ fontSize: 11 }}>
            <CheckCircle size={11} /> Verified
          </span>
        );
      case 'warning':
        return (
          <span className="nx-badge nx-badge-yellow" style={{ fontSize: 11 }}>
            <AlertTriangle size={11} /> Review
          </span>
        );
      case 'alert':
        return (
          <span className="nx-badge" style={{ background: 'rgba(239,68,68,0.15)', color: '#f87171', border: '1px solid rgba(239,68,68,0.3)', fontSize: 11 }}>
            <AlertOctagon size={11} /> High Risk
          </span>
        );
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1000,
        background: 'rgba(0,0,0,0.75)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        animation: 'fadeIn 0.15s ease',
      }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        style={{
          background: 'var(--nodex-card)',
          border: '1px solid var(--nodex-border)',
          borderRadius: 20,
          width: '100%',
          maxWidth: 620,
          boxShadow: '0 40px 100px rgba(0,0,0,0.6)',
          animation: 'slideUp 0.25s cubic-bezier(0.16,1,0.3,1)',
          maxHeight: '90vh',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Header */}
        <div style={{
          padding: '20px 24px',
          borderBottom: '1px solid var(--nodex-border)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              background: 'rgba(37,99,235,0.15)',
              border: '1px solid rgba(37,99,235,0.25)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--nodex-blue-light)',
            }}>
              <Shield size={18} />
            </div>
            <div>
              <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--nodex-text)' }}>Security Activity & Audit Logs</div>
              <div style={{ fontSize: 12, color: 'var(--nodex-muted)' }}>Real-time location, IP, and event telemetry</div>
            </div>
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--nodex-muted)',
              cursor: 'pointer',
              fontSize: 18,
            }}
          >
            ✕
          </button>
        </div>

        {/* Filter Toolbar */}
        <div style={{
          padding: '12px 24px',
          borderBottom: '1px solid var(--nodex-border)',
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          background: 'var(--nodex-surface)',
        }}>
          <Filter size={14} color="var(--nodex-muted)" />
          <span style={{ fontSize: 12, color: 'var(--nodex-muted)', marginRight: 4 }}>Filter:</span>
          {(['all', 'login', 'security'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              style={{
                background: filter === tab ? 'var(--nodex-blue)' : 'transparent',
                color: filter === tab ? '#fff' : 'var(--nodex-muted)',
                border: filter === tab ? 'none' : '1px solid var(--nodex-border)',
                borderRadius: 14,
                padding: '4px 10px',
                fontSize: 11,
                fontWeight: 600,
                cursor: 'pointer',
                textTransform: 'capitalize',
                transition: 'all 0.15s ease',
              }}
            >
              {tab === 'all' ? 'All Events' : tab === 'login' ? 'Sign-ins' : 'Security Changes'}
            </button>
          ))}
        </div>

        {/* Audit Log Timeline */}
        <div style={{ padding: '20px 24px', overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: 12 }}>
          {filteredLogs.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '30px 0', color: 'var(--nodex-muted)', fontSize: 13 }}>
              No audit logs match this filter.
            </div>
          ) : (
            filteredLogs.map(item => (
              <div
                key={item.id}
                style={{
                  background: 'var(--nodex-surface)',
                  border: '1px solid var(--nodex-border)',
                  borderRadius: 12,
                  padding: '14px 16px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                  transition: 'border-color 0.2s',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--nodex-text)' }}>{item.title}</span>
                    {getStatusBadge(item.status)}
                  </div>
                  <span style={{ fontSize: 11, color: 'var(--nodex-muted)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <Clock size={11} /> {new Date(item.timestamp).toLocaleString('en-US', { dateStyle: 'short', timeStyle: 'short' })}
                  </span>
                </div>

                <div style={{ fontSize: 12, color: 'var(--nodex-muted)' }}>
                  {item.description}
                </div>

                {/* Telemetry info pills */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap', paddingTop: 6, borderTop: '1px solid var(--nodex-border)' }}>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 11, color: 'var(--nodex-muted)' }}>
                    <MapPin size={11} color="var(--nodex-blue-light)" />
                    <span>Location: <strong style={{ color: 'var(--nodex-text)' }}>{item.location}</strong></span>
                  </div>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 11, color: 'var(--nodex-muted)' }}>
                    <Monitor size={11} color="#10b981" />
                    <span>Client: <strong style={{ color: 'var(--nodex-text)' }}>{item.device}</strong></span>
                  </div>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 11, color: 'var(--nodex-muted)' }}>
                    <span>IP: <strong style={{ fontFamily: 'monospace', color: 'var(--nodex-text)' }}>{item.ip}</strong></span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div style={{
          padding: '16px 24px',
          borderTop: '1px solid var(--nodex-border)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}>
          <div style={{ fontSize: 11, color: 'var(--nodex-muted)' }}>
            🔒 Node.X Telemetry Vault active
          </div>
          <button className="nx-btn nx-btn-secondary" style={{ width: 'auto', padding: '8px 18px', fontSize: 13 }} onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
