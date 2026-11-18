import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import type { User, AuthPage } from '../types/auth';
import { authService } from '../services/authService';
import {
  firebaseAuthService,
  getActiveAuthMode,
  setActiveAuthMode,
  mapFirebaseError,
} from '../services/firebaseAuthService';

interface Notification {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  message: string;
  removing?: boolean;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  currentPage: AuthPage;
  authMode: 'firebase' | 'local';
  setAuthMode: (mode: 'firebase' | 'local') => void;
  navigate: (page: AuthPage) => void;
  notifications: Notification[];
  addNotification: (type: Notification['type'], message: string) => void;
  removeNotification: (id: string) => void;
  login: (identifier: string, password: string, rememberMe: boolean) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  register: (data: { fullName: string; email: string; username: string; password: string; confirmPassword: string }) => Promise<void>;
  logout: () => void;
  sendPasswordReset: (email: string) => Promise<void>;
  resetPassword: (token: string, password: string) => Promise<void>;
  verifyEmail: (token: string) => Promise<void>;
  updateUserProfile: (data: { fullName: string; username: string }) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState<AuthPage>('login');
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [authMode, setAuthModeState] = useState<'firebase' | 'local'>(getActiveAuthMode());

  const setAuthMode = useCallback((mode: 'firebase' | 'local') => {
    setActiveAuthMode(mode);
    setAuthModeState(mode);
  }, []);

  const addNotification = useCallback((type: Notification['type'], message: string) => {
    const id = crypto.randomUUID();
    setNotifications(prev => [...prev, { id, type, message }]);
    setTimeout(() => {
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, removing: true } : n));
      setTimeout(() => {
        setNotifications(prev => prev.filter(n => n.id !== id));
      }, 300);
    }, 4500);
  }, []);

  const removeNotification = useCallback((id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, removing: true } : n));
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 300);
  }, []);

  // Sync auth state on mount
  useEffect(() => {
    let unsubscribeFirebase: (() => void) | undefined;

    if (authMode === 'firebase' && firebaseAuthService.isConfigured()) {
      try {
        unsubscribeFirebase = firebaseAuthService.onAuthStateChanged((fbUser) => {
          if (fbUser) {
            setUser(fbUser);
            setCurrentPage('dashboard');
          } else {
            // Check local fallback
            const localUser = authService.getCurrentUser();
            if (localUser) {
              setUser(localUser);
              setCurrentPage('dashboard');
            }
          }
          setIsLoading(false);
        });
      } catch (err) {
        console.warn('Firebase sync initialization warning:', err);
        const localUser = authService.getCurrentUser();
        if (localUser) {
          setUser(localUser);
          setCurrentPage('dashboard');
        }
        setIsLoading(false);
      }
    } else {
      const currentUser = authService.getCurrentUser();
      if (currentUser) {
        setUser(currentUser);
        setCurrentPage('dashboard');
      }
      setIsLoading(false);
    }

    return () => {
      if (unsubscribeFirebase) unsubscribeFirebase();
    };
  }, [authMode]);

  const navigate = useCallback((page: AuthPage) => {
    setCurrentPage(page);
  }, []);

  const login = useCallback(async (identifier: string, password: string, rememberMe: boolean) => {
    if (authMode === 'firebase' && firebaseAuthService.isConfigured()) {
      try {
        const u = await firebaseAuthService.login(identifier, password);
        setUser(u);
        setCurrentPage('dashboard');
        addNotification('success', `Welcome back, ${u.fullName}! (Cloud authenticated)`);
        return;
      } catch (fbErr) {
        console.warn('Firebase login attempt failed:', fbErr);
        throw new Error(mapFirebaseError(fbErr));
      }
    }

    // Default WebCrypto Local Engine
    const u = await authService.login(identifier, password, rememberMe);
    setUser(u);
    setCurrentPage('dashboard');
    addNotification('success', `Welcome back, ${u.fullName.split(' ')[0]}!`);
  }, [authMode, addNotification]);

  const loginWithGoogle = useCallback(async () => {
    if (authMode === 'firebase' && firebaseAuthService.isConfigured()) {
      try {
        const u = await firebaseAuthService.loginWithGoogle();
        setUser(u);
        setCurrentPage('dashboard');
        addNotification('success', 'Signed in via Official Google Firebase OAuth!');
        return;
      } catch (fbErr) {
        console.warn('Firebase Google signin error:', fbErr);
        throw new Error((fbErr as Error).message || 'Google authentication failed.');
      }
    }

    // High fidelity simulated Google flow
    const u = await authService.loginWithGoogle();
    setUser(u);
    setCurrentPage('dashboard');
    addNotification('success', 'Signed in with Google successfully!');
  }, [authMode, addNotification]);

  const register = useCallback(async (data: { fullName: string; email: string; username: string; password: string; confirmPassword: string }) => {
    if (authMode === 'firebase' && firebaseAuthService.isConfigured()) {
      try {
        const u = await firebaseAuthService.register(data);
        setUser(u);
        setCurrentPage('dashboard');
        addNotification('success', 'Firebase account created! Verification email dispatched.');
        return;
      } catch (fbErr) {
        throw new Error((fbErr as Error).message || 'Firebase registration error.');
      }
    }

    const u = await authService.register(data);
    setUser(u);
    setCurrentPage('verify-email');
    addNotification('info', 'Account created! Please verify your email address.');
  }, [authMode, addNotification]);

  const logout = useCallback(async () => {
    if (authMode === 'firebase' && firebaseAuthService.isConfigured()) {
      try {
        await firebaseAuthService.logout();
      } catch (e) {
        console.warn('Firebase signout warning:', e);
      }
    }
    authService.logout();
    setUser(null);
    setCurrentPage('login');
    addNotification('info', 'You have been signed out.');
  }, [authMode, addNotification]);

  const sendPasswordReset = useCallback(async (email: string) => {
    if (authMode === 'firebase' && firebaseAuthService.isConfigured()) {
      await firebaseAuthService.sendPasswordReset(email);
      addNotification('success', 'Firebase password reset link dispatched to your email.');
      return;
    }
    await authService.sendPasswordReset(email);
  }, [authMode, addNotification]);

  const resetPassword = useCallback(async (token: string, password: string) => {
    await authService.resetPassword(token, password);
    setCurrentPage('login');
    addNotification('success', 'Password reset successfully! Please sign in.');
  }, [addNotification]);

  const verifyEmail = useCallback(async (token: string) => {
    await authService.verifyEmail(token);
    if (user) {
      setUser({ ...user, emailVerified: true });
    }
    setCurrentPage('dashboard');
    addNotification('success', 'Email verified successfully!');
  }, [user, addNotification]);

  const updateUserProfile = useCallback(async (data: { fullName: string; username: string }) => {
    if (!user) throw new Error('Not authenticated.');
    const updated = await authService.updateProfile(user.id, data);
    setUser(updated);
    addNotification('success', 'Profile updated successfully!');
  }, [user, addNotification]);

  return (
    <AuthContext.Provider value={{
      user, isAuthenticated: !!user, isLoading, currentPage, authMode, setAuthMode, navigate,
      notifications, addNotification, removeNotification,
      login, loginWithGoogle, register, logout,
      sendPasswordReset, resetPassword, verifyEmail, updateUserProfile,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
