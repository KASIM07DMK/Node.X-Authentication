export interface SecurityAuditLog {
  id: string;
  userId: string;
  action: 'login' | 'logout' | 'register' | 'password_change' | '2fa_enable' | '2fa_disable' | 'profile_update';
  title: string;
  description: string;
  timestamp: string;
  ip: string;
  location: string;
  device: string;
  browser: string;
  status: 'success' | 'warning' | 'alert';
}

const AUDIT_STORAGE_PREFIX = 'nodex_audit_logs_';

// Client-side detection helpers
export function detectClientEnvironment() {
  const ua = navigator.userAgent;
  let browser = 'Unknown Browser';
  if (ua.includes('Edg/')) browser = 'Edge';
  else if (ua.includes('Chrome/')) browser = 'Chrome';
  else if (ua.includes('Firefox/')) browser = 'Firefox';
  else if (ua.includes('Safari/') && !ua.includes('Chrome')) browser = 'Safari';

  let os = 'Unknown OS';
  if (ua.includes('Windows')) os = 'Windows';
  else if (ua.includes('Macintosh') || ua.includes('Mac OS')) os = 'macOS';
  else if (ua.includes('Linux')) os = 'Linux';
  else if (ua.includes('Android')) os = 'Android';
  else if (ua.includes('iPhone') || ua.includes('iPad')) os = 'iOS';

  return { browser, os, device: `${os} (${browser})` };
}

export const auditService = {
  getLogs(userId: string): SecurityAuditLog[] {
    try {
      const raw = localStorage.getItem(`${AUDIT_STORAGE_PREFIX}${userId}`);
      if (raw) return JSON.parse(raw);
    } catch {
      // fallback
    }

    // Default initial mock security baseline
    const env = detectClientEnvironment();
    const now = Date.now();
    const defaults: SecurityAuditLog[] = [
      {
        id: crypto.randomUUID(),
        userId,
        action: 'login',
        title: 'Successful Sign-In',
        description: `Authenticated via Node.X Portal from ${env.browser}`,
        timestamp: new Date(now).toISOString(),
        ip: '192.168.1.104',
        location: 'Current Session (Local)',
        device: env.os,
        browser: env.browser,
        status: 'success',
      },
      {
        id: crypto.randomUUID(),
        userId,
        action: 'register',
        title: 'Node.X Account Identity Provisioned',
        description: 'Account created with SHA-256 WebCrypto security standard',
        timestamp: new Date(now - 86400000 * 2).toISOString(),
        ip: '192.168.1.104',
        location: 'Current Session (Local)',
        device: env.os,
        browser: env.browser,
        status: 'success',
      },
    ];

    this.saveLogs(userId, defaults);
    return defaults;
  },

  saveLogs(userId: string, logs: SecurityAuditLog[]) {
    try {
      localStorage.setItem(`${AUDIT_STORAGE_PREFIX}${userId}`, JSON.stringify(logs.slice(0, 30)));
    } catch {
      // ignore
    }
  },

  log(userId: string, entry: Omit<SecurityAuditLog, 'id' | 'timestamp' | 'device' | 'browser'>) {
    const env = detectClientEnvironment();
    const current = this.getLogs(userId);
    const newEntry: SecurityAuditLog = {
      ...entry,
      id: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
      device: env.os,
      browser: env.browser,
    };
    const updated = [newEntry, ...current];
    this.saveLogs(userId, updated);
    return newEntry;
  },
};
