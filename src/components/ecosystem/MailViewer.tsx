import { useState } from 'react';
import { Mail, Send, Inbox } from 'lucide-react';

interface MailMessage {
  id: string;
  sender: string;
  subject: string;
  snippet: string;
  time: string;
  unread: boolean;
}

export default function MailViewer({ userEmail }: { userEmail: string }) {
  const [messages, setMessages] = useState<MailMessage[]>([
    {
      id: '1',
      sender: 'Node.X Security Operations',
      subject: 'Welcome to Node.X Identity Network',
      snippet: 'Your single sign-on digital identity is now verified and active across all ecosystem services.',
      time: '10:45 AM',
      unread: true,
    },
    {
      id: '2',
      sender: 'Firebase Team',
      subject: 'Cloud Authentication Integration Status',
      snippet: 'OAuth credentials and Firebase project node-x99352 have been successfully linked.',
      time: 'Yesterday',
      unread: false,
    },
  ]);

  const [selectedMail, setSelectedMail] = useState<MailMessage | null>(null);
  const [showCompose, setShowCompose] = useState(false);
  const [composeTo, setComposeTo] = useState('');
  const [composeSubject, setComposeSubject] = useState('');
  const [composeBody, setComposeBody] = useState('');

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!composeTo.trim() || !composeSubject.trim()) return;
    const newMsg: MailMessage = {
      id: crypto.randomUUID(),
      sender: userEmail,
      subject: `[Sent] ${composeSubject}`,
      snippet: composeBody.slice(0, 80) + '...',
      time: 'Just now',
      unread: false,
    };
    setMessages([newMsg, ...messages]);
    setShowCompose(false);
    setComposeTo('');
    setComposeSubject('');
    setComposeBody('');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {/* Header bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--nodex-muted)' }}>
          <Inbox size={15} color="#10b981" />
          <span>Alias: <strong style={{ color: 'var(--nodex-text)' }}>{userEmail.split('@')[0]}@nodex.app</strong></span>
        </div>
        <button
          type="button"
          onClick={() => setShowCompose(!showCompose)}
          style={{
            background: '#10b981',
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
          <Send size={13} /> {showCompose ? 'Close Compose' : 'Compose'}
        </button>
      </div>

      {showCompose && (
        <form onSubmit={handleSend} style={{
          background: 'var(--nodex-surface)',
          border: '1px solid var(--nodex-border)',
          borderRadius: 12,
          padding: '14px 16px',
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
        }}>
          <input
            type="email"
            placeholder="To: (e.g. colleague@nodex.app)"
            value={composeTo}
            onChange={e => setComposeTo(e.target.value)}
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
            placeholder="Subject"
            value={composeSubject}
            onChange={e => setComposeSubject(e.target.value)}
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
          <textarea
            placeholder="Message body..."
            rows={3}
            value={composeBody}
            onChange={e => setComposeBody(e.target.value)}
            style={{
              background: 'var(--nodex-card)',
              border: '1px solid var(--nodex-border)',
              borderRadius: 8,
              padding: '8px 12px',
              color: 'var(--nodex-text)',
              fontSize: 13,
              resize: 'none',
            }}
          />
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <button
              type="submit"
              style={{
                background: '#10b981',
                border: 'none',
                borderRadius: 6,
                color: '#fff',
                padding: '6px 14px',
                fontSize: 12,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Send Encrypted
            </button>
          </div>
        </form>
      )}

      {/* Message List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 220, overflowY: 'auto' }}>
        {messages.map(m => (
          <div
            key={m.id}
            onClick={() => {
              setSelectedMail(selectedMail?.id === m.id ? null : m);
              if (m.unread) {
                setMessages(messages.map(msg => msg.id === m.id ? { ...msg, unread: false } : msg));
              }
            }}
            style={{
              background: m.unread ? 'rgba(16,185,129,0.07)' : 'var(--nodex-surface)',
              border: `1px solid ${m.unread ? 'rgba(16,185,129,0.25)' : 'var(--nodex-border)'}`,
              borderRadius: 10,
              padding: '10px 14px',
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              gap: 4,
              transition: 'border-color 0.2s',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Mail size={13} color="#10b981" />
                <span style={{ fontSize: 13, fontWeight: m.unread ? 800 : 600, color: 'var(--nodex-text)' }}>
                  {m.sender}
                </span>
                {m.unread && (
                  <span className="nx-badge nx-badge-green" style={{ fontSize: 9 }}>New</span>
                )}
              </div>
              <span style={{ fontSize: 11, color: 'var(--nodex-muted)' }}>{m.time}</span>
            </div>

            <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--nodex-text)' }}>
              {m.subject}
            </div>

            <div style={{ fontSize: 11, color: 'var(--nodex-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {m.snippet}
            </div>

            {selectedMail?.id === m.id && (
              <div style={{
                marginTop: 8,
                paddingTop: 8,
                borderTop: '1px solid var(--nodex-border)',
                fontSize: 12,
                color: 'var(--nodex-text)',
                lineHeight: 1.5,
              }}>
                {m.snippet}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
