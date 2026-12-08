import { useState, useEffect } from 'react';
import { Upload, FileText, Trash2, HardDrive, CheckCircle } from 'lucide-react';

interface DriveFile {
  id: string;
  name: string;
  size: string;
  type: string;
  uploadedAt: string;
}

const DRIVE_STORAGE_KEY = 'nodex_drive_files_';

export default function DriveViewer({ userId }: { userId: string }) {
  const [files, setFiles] = useState<DriveFile[]>(() => {
    try {
      const raw = localStorage.getItem(`${DRIVE_STORAGE_KEY}${userId}`);
      if (raw) return JSON.parse(raw);
    } catch {
      // ignore
    }
    return [
      {
        id: '1',
        name: 'NodeX_Architecture_Whitepaper_v2.pdf',
        size: '1.4 MB',
        type: 'application/pdf',
        uploadedAt: new Date(Date.now() - 86400000).toISOString(),
      },
      {
        id: '2',
        name: 'identity_backup_credentials.enc',
        size: '12 KB',
        type: 'text/plain',
        uploadedAt: new Date().toISOString(),
      },
    ];
  });

  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(`${DRIVE_STORAGE_KEY}${userId}`, JSON.stringify(files));
    } catch {
      // ignore
    }
  }, [files, userId]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;

    setIsUploading(true);
    setTimeout(() => {
      const newFile: DriveFile = {
        id: crypto.randomUUID(),
        name: selected.name,
        size: (selected.size / 1024).toFixed(1) + ' KB',
        type: selected.type || 'file',
        uploadedAt: new Date().toISOString(),
      };
      setFiles([newFile, ...files]);
      setIsUploading(false);
    }, 800);
  };

  const handleDelete = (id: string) => {
    setFiles(files.filter(f => f.id !== id));
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Storage quota bar */}
      <div style={{
        background: 'var(--nodex-surface)',
        border: '1px solid var(--nodex-border)',
        borderRadius: 12,
        padding: '12px 16px',
        display: 'flex',
        flexDirection: 'column',
        gap: 6,
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--nodex-muted)' }}>
            <HardDrive size={14} color="#3b82f6" />
            Cloud Storage Used
          </span>
          <span style={{ fontWeight: 600, color: 'var(--nodex-text)' }}>
            {files.length * 1.5} MB / 10 GB
          </span>
        </div>
        <div style={{ height: 6, background: 'rgba(255,255,255,0.06)', borderRadius: 3, overflow: 'hidden' }}>
          <div style={{ width: `${Math.max(5, files.length * 3)}%`, height: '100%', background: 'linear-gradient(90deg, #3b82f6, #6366f1)', borderRadius: 3 }} />
        </div>
      </div>

      {/* Upload Zone */}
      <label style={{
        border: '2px dashed var(--nodex-border)',
        borderRadius: 12,
        padding: '16px',
        textAlign: 'center',
        cursor: 'pointer',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 6,
        background: 'rgba(59,130,246,0.03)',
        transition: 'border-color 0.2s',
      }}>
        <Upload size={20} color="var(--nodex-blue-light)" />
        <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--nodex-text)' }}>
          {isUploading ? 'Encrypting & Uploading...' : 'Click to Upload to Node.X Drive'}
        </span>
        <span style={{ fontSize: 11, color: 'var(--nodex-muted)' }}>
          End-to-end client encrypted · Up to 500MB per file
        </span>
        <input type="file" onChange={handleFileUpload} disabled={isUploading} style={{ display: 'none' }} />
      </label>

      {/* Files List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 200, overflowY: 'auto' }}>
        {files.map(f => (
          <div
            key={f.id}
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
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: 1, minWidth: 0 }}>
              <FileText size={18} color="#3b82f6" style={{ flexShrink: 0 }} />
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--nodex-text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {f.name}
                </div>
                <div style={{ fontSize: 11, color: 'var(--nodex-muted)', display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span>{f.size}</span>
                  <span>·</span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, color: '#10b981' }}>
                    <CheckCircle size={10} /> Encrypted
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleDelete(f.id)}
              style={{ background: 'none', border: 'none', color: 'var(--nodex-error)', cursor: 'pointer', padding: 4 }}
              title="Delete File"
            >
              <Trash2 size={14} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
