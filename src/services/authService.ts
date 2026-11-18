import type { User, RegisterFormData } from '../types/auth';

const STORAGE_KEY = 'nodex_users';
const SESSION_KEY = 'nodex_session';
const RESET_TOKENS_KEY = 'nodex_reset_tokens';
const VERIFY_TOKENS_KEY = 'nodex_verify_tokens';

// --- Helpers ---
async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(password + 'nodex_salt_v1');
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

function generateId(): string {
  return crypto.randomUUID();
}

function getUsers(): Record<string, User & { passwordHash: string }> {
  const raw = localStorage.getItem(STORAGE_KEY);
  return raw ? JSON.parse(raw) : {};
}

function saveUsers(users: Record<string, User & { passwordHash: string }>) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
}

function getResetTokens(): Record<string, { email: string; expires: number }> {
  const raw = localStorage.getItem(RESET_TOKENS_KEY);
  return raw ? JSON.parse(raw) : {};
}

function saveResetTokens(tokens: Record<string, { email: string; expires: number }>) {
  localStorage.setItem(RESET_TOKENS_KEY, JSON.stringify(tokens));
}

function getVerifyTokens(): Record<string, { userId: string; expires: number }> {
  const raw = localStorage.getItem(VERIFY_TOKENS_KEY);
  return raw ? JSON.parse(raw) : {};
}

function saveVerifyTokens(tokens: Record<string, { userId: string; expires: number }>) {
  localStorage.setItem(VERIFY_TOKENS_KEY, JSON.stringify(tokens));
}

// --- Auth Service ---
export const authService = {
  async register(data: RegisterFormData): Promise<User> {
    const users = getUsers();

    // Check duplicates
    const existing = Object.values(users).find(
      u => u.email.toLowerCase() === data.email.toLowerCase() ||
           u.username.toLowerCase() === data.username.toLowerCase()
    );
    if (existing) {
      if (existing.email.toLowerCase() === data.email.toLowerCase()) {
        throw new Error('An account with this email already exists.');
      }
      throw new Error('This username is already taken.');
    }

    const passwordHash = await hashPassword(data.password);
    const id = generateId();
    const verifyToken = generateId();

    const newUser: User & { passwordHash: string } = {
      id,
      email: data.email.toLowerCase(),
      username: data.username.toLowerCase(),
      fullName: data.fullName,
      passwordHash,
      createdAt: new Date().toISOString(),
      emailVerified: false,
      lastLogin: new Date().toISOString(),
    };

    users[id] = newUser;
    saveUsers(users);

    // Store email verification token (expires in 24h)
    const verifyTokens = getVerifyTokens();
    verifyTokens[verifyToken] = { userId: id, expires: Date.now() + 86400000 };
    saveVerifyTokens(verifyTokens);

    // Simulate sending email: expose token via sessionStorage for demo
    sessionStorage.setItem('nodex_pending_verify_token', verifyToken);
    sessionStorage.setItem('nodex_pending_verify_email', data.email);

    const { passwordHash: _, ...user } = newUser;
    return user;
  },

  async login(identifier: string, password: string, rememberMe: boolean): Promise<User> {
    const users = getUsers();
    const passwordHash = await hashPassword(password);

    const found = Object.values(users).find(
      u =>
        (u.email.toLowerCase() === identifier.toLowerCase() ||
         u.username.toLowerCase() === identifier.toLowerCase()) &&
        u.passwordHash === passwordHash
    );

    if (!found) {
      throw new Error('Invalid email/username or password.');
    }

    // Update lastLogin
    found.lastLogin = new Date().toISOString();
    saveUsers(users);

    const session = {
      userId: found.id,
      expires: rememberMe ? Date.now() + 30 * 86400000 : Date.now() + 86400000,
    };

    if (rememberMe) {
      localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    } else {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
    }

    const { passwordHash: _, ...user } = found;
    return user;
  },

  async loginWithGoogle(): Promise<User> {
    // Simulated Google OAuth flow
    await new Promise(res => setTimeout(res, 1200));
    const users = getUsers();

    const googleEmail = `google_user_${Date.now()}@gmail.com`;
    const googleUsername = `guser_${Math.floor(Math.random() * 90000) + 10000}`;
    const id = generateId();

    const googleUser: User & { passwordHash: string } = {
      id,
      email: googleEmail,
      username: googleUsername,
      fullName: 'Google User',
      passwordHash: 'google_oauth',
      createdAt: new Date().toISOString(),
      emailVerified: true,
      lastLogin: new Date().toISOString(),
    };

    users[id] = googleUser;
    saveUsers(users);

    const session = {
      userId: id,
      expires: Date.now() + 86400000,
    };
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));

    const { passwordHash: _, ...user } = googleUser;
    return user;
  },

  logout() {
    localStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(SESSION_KEY);
  },

  getCurrentUser(): User | null {
    const sessionRaw =
      localStorage.getItem(SESSION_KEY) ||
      sessionStorage.getItem(SESSION_KEY);

    if (!sessionRaw) return null;

    const session = JSON.parse(sessionRaw);
    if (Date.now() > session.expires) {
      this.logout();
      return null;
    }

    const users = getUsers();
    const found = users[session.userId];
    if (!found) return null;

    const { passwordHash: _, ...user } = found;
    return user;
  },

  async sendPasswordReset(email: string): Promise<void> {
    const users = getUsers();
    const found = Object.values(users).find(
      u => u.email.toLowerCase() === email.toLowerCase()
    );

    // Always succeed to prevent user enumeration
    if (!found) return;

    const token = generateId();
    const tokens = getResetTokens();
    tokens[token] = { email: found.email, expires: Date.now() + 3600000 }; // 1 hour
    saveResetTokens(tokens);

    // Expose token via sessionStorage for demo
    sessionStorage.setItem('nodex_reset_token', token);
    sessionStorage.setItem('nodex_reset_email', found.email);
  },

  async resetPassword(token: string, newPassword: string): Promise<void> {
    const tokens = getResetTokens();
    const tokenData = tokens[token];

    if (!tokenData) throw new Error('Invalid or expired reset link.');
    if (Date.now() > tokenData.expires) {
      delete tokens[token];
      saveResetTokens(tokens);
      throw new Error('This reset link has expired. Please request a new one.');
    }

    const users = getUsers();
    const user = Object.values(users).find(
      u => u.email.toLowerCase() === tokenData.email.toLowerCase()
    );

    if (!user) throw new Error('Account not found.');

    user.passwordHash = await hashPassword(newPassword);
    saveUsers(users);

    delete tokens[token];
    saveResetTokens(tokens);
    sessionStorage.removeItem('nodex_reset_token');
    sessionStorage.removeItem('nodex_reset_email');
  },

  async verifyEmail(token: string): Promise<void> {
    const tokens = getVerifyTokens();
    const tokenData = tokens[token];

    if (!tokenData) throw new Error('Invalid or expired verification link.');
    if (Date.now() > tokenData.expires) {
      delete tokens[token];
      saveVerifyTokens(tokens);
      throw new Error('This verification link has expired. Please request a new one.');
    }

    const users = getUsers();
    const user = users[tokenData.userId];
    if (!user) throw new Error('Account not found.');

    user.emailVerified = true;
    saveUsers(users);

    delete tokens[tokenData.userId];
    saveVerifyTokens(tokens);
    sessionStorage.removeItem('nodex_pending_verify_token');
    sessionStorage.removeItem('nodex_pending_verify_email');
  },

  getPendingVerifyToken(): { token: string; email: string } | null {
    const token = sessionStorage.getItem('nodex_pending_verify_token');
    const email = sessionStorage.getItem('nodex_pending_verify_email');
    if (token && email) return { token, email };
    return null;
  },

  getResetToken(): { token: string; email: string } | null {
    const token = sessionStorage.getItem('nodex_reset_token');
    const email = sessionStorage.getItem('nodex_reset_email');
    if (token && email) return { token, email };
    return null;
  },

  async updateProfile(userId: string, data: { fullName: string; username: string }): Promise<User> {
    const users = getUsers();
    const user = users[userId];
    if (!user) throw new Error('User not found.');

    // Check username uniqueness (excluding self)
    const taken = Object.values(users).find(
      u => u.id !== userId && u.username.toLowerCase() === data.username.toLowerCase()
    );
    if (taken) throw new Error('This username is already taken.');

    user.fullName = data.fullName.trim();
    user.username = data.username.trim().toLowerCase();
    saveUsers(users);

    const { passwordHash: _, ...updated } = user;
    return updated;
  },
};
