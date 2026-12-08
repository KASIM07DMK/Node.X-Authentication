import { initializeApp, getApps, getApp } from 'firebase/app';
import type { FirebaseApp } from 'firebase/app';
import {
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  sendEmailVerification,
  signInWithPopup,
  GoogleAuthProvider,
  updateProfile,
  onAuthStateChanged,
} from 'firebase/auth';
import type { Auth, User as FirebaseUser } from 'firebase/auth';
import type { User, RegisterFormData } from '../types/auth';

const FIREBASE_CONFIG_KEY = 'nodex_firebase_config';
const AUTH_ENGINE_MODE_KEY = 'nodex_auth_engine_mode'; // 'firebase' | 'local'

export interface FirebaseCustomConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket?: string;
  messagingSenderId?: string;
  appId?: string;
}

export function getStoredFirebaseConfig(): FirebaseCustomConfig | null {
  try {
    const raw = localStorage.getItem(FIREBASE_CONFIG_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // fallback
  }

  // Check Vite environment variables
  if (import.meta.env.VITE_FIREBASE_API_KEY && import.meta.env.VITE_FIREBASE_PROJECT_ID) {
    return {
      apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
      authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || `${import.meta.env.VITE_FIREBASE_PROJECT_ID}.firebaseapp.com`,
      projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
      storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
      messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
      appId: import.meta.env.VITE_FIREBASE_APP_ID,
    };
  }

  return null;
}

export function saveStoredFirebaseConfig(config: FirebaseCustomConfig) {
  localStorage.setItem(FIREBASE_CONFIG_KEY, JSON.stringify(config));
  localStorage.setItem(AUTH_ENGINE_MODE_KEY, 'firebase');
}

export function clearStoredFirebaseConfig() {
  localStorage.removeItem(FIREBASE_CONFIG_KEY);
  localStorage.setItem(AUTH_ENGINE_MODE_KEY, 'local');
}

export function getActiveAuthMode(): 'firebase' | 'local' {
  const mode = localStorage.getItem(AUTH_ENGINE_MODE_KEY);
  if (mode === 'local') return 'local';
  if (mode === 'firebase' && getStoredFirebaseConfig()) return 'firebase';
  if (getStoredFirebaseConfig()) return 'firebase';
  return 'local';
}

export function setActiveAuthMode(mode: 'firebase' | 'local') {
  localStorage.setItem(AUTH_ENGINE_MODE_KEY, mode);
}

let firebaseAppInstance: FirebaseApp | null = null;
let firebaseAuthInstance: Auth | null = null;

export function getFirebaseInstances(): { app: FirebaseApp; auth: Auth } | null {
  const config = getStoredFirebaseConfig();
  if (!config || !config.apiKey || !config.projectId) return null;

  try {
    if (!firebaseAppInstance) {
      firebaseAppInstance = getApps().length > 0 ? getApp() : initializeApp(config);
    }
    if (!firebaseAuthInstance) {
      firebaseAuthInstance = getAuth(firebaseAppInstance);
    }
    return { app: firebaseAppInstance, auth: firebaseAuthInstance };
  } catch (err) {
    console.warn('Failed to initialize Firebase instances:', err);
    return null;
  }
}

export function mapFirebaseUser(fbUser: FirebaseUser): User {
  const emailName = fbUser.email ? fbUser.email.split('@')[0] : 'user';
  return {
    id: fbUser.uid,
    email: fbUser.email || '',
    username: fbUser.displayName ? fbUser.displayName.toLowerCase().replace(/\s+/g, '_') : emailName,
    fullName: fbUser.displayName || (emailName.charAt(0).toUpperCase() + emailName.slice(1)),
    createdAt: fbUser.metadata.creationTime || new Date().toISOString(),
    emailVerified: fbUser.emailVerified,
    lastLogin: fbUser.metadata.lastSignInTime || new Date().toISOString(),
    avatar: fbUser.photoURL || undefined,
  };
}

// --- Firebase Error Mapper ---
export function mapFirebaseError(error: unknown): string {
  const code = (error as { code?: string })?.code ?? '';
  const map: Record<string, string> = {
    'auth/user-not-found':        'No account found with this email address.',
    'auth/wrong-password':        'Incorrect password. Please try again.',
    'auth/invalid-credential':    'Invalid email or password. Please check and try again.',
    'auth/email-already-in-use':  'An account with this email already exists.',
    'auth/weak-password':         'Password must be at least 6 characters.',
    'auth/invalid-email':         'Please enter a valid email address.',
    'auth/too-many-requests':     'Too many failed attempts. Please wait a few minutes.',
    'auth/user-disabled':         'This account has been disabled. Contact support.',
    'auth/network-request-failed':'Network error. Please check your connection.',
    'auth/popup-closed-by-user':  'Sign-in popup was closed before completing.',
    'auth/cancelled-popup-request':'Only one popup request is allowed at a time.',
    'auth/popup-blocked':         'Popup was blocked by your browser. Please allow popups.',
    'auth/account-exists-with-different-credential':
      'An account already exists with a different sign-in method.',
    'auth/requires-recent-login': 'Please sign in again to perform this action.',
    'auth/expired-action-code':   'This link has expired. Please request a new one.',
    'auth/invalid-action-code':   'This link is invalid. Please request a new one.',
    'auth/operation-not-allowed': 'Google Sign-In is not enabled yet in your Firebase Console. Go to Firebase Console > Authentication > Sign-in method and enable Google.',
    'auth/unauthorized-domain':   'This domain is not authorized. Go to Firebase Console > Authentication > Settings > Authorized domains and ensure localhost is added.',
  };
  if (code && map[code]) return map[code];
  const msg = (error as Error)?.message ?? '';
  return msg || 'An authentication error occurred. Please try again.';
}

export const firebaseAuthService = {
  isConfigured(): boolean {
    return !!getStoredFirebaseConfig();
  },

  async register(data: RegisterFormData): Promise<User> {
    const instances = getFirebaseInstances();
    if (!instances) throw new Error('Live Firebase Auth is not configured. Please supply Firebase credentials.');

    const cred = await createUserWithEmailAndPassword(instances.auth, data.email, data.password);
    
    // Update display name
    if (data.fullName) {
      await updateProfile(cred.user, { displayName: data.fullName });
    }

    // Trigger verification email
    try {
      await sendEmailVerification(cred.user);
    } catch (e) {
      console.warn('Failed to dispatch Firebase email verification:', e);
    }

    return mapFirebaseUser(cred.user);
  },

  async login(email: string, password: string): Promise<User> {
    const instances = getFirebaseInstances();
    if (!instances) throw new Error('Live Firebase Auth is not configured.');

    const cred = await signInWithEmailAndPassword(instances.auth, email, password);
    return mapFirebaseUser(cred.user);
  },

  async loginWithGoogle(): Promise<User> {
    const instances = getFirebaseInstances();
    if (!instances) throw new Error('Live Firebase Auth is not configured.');

    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    const cred = await signInWithPopup(instances.auth, provider);
    return mapFirebaseUser(cred.user);
  },

  async logout(): Promise<void> {
    const instances = getFirebaseInstances();
    if (instances) {
      await signOut(instances.auth);
    }
  },

  async sendPasswordReset(email: string): Promise<void> {
    const instances = getFirebaseInstances();
    if (!instances) throw new Error('Live Firebase Auth is not configured.');

    await sendPasswordResetEmail(instances.auth, email);
  },

  onAuthStateChanged(callback: (user: User | null) => void): () => void {
    const instances = getFirebaseInstances();
    if (!instances) return () => {};

    return onAuthStateChanged(instances.auth, (fbUser) => {
      if (fbUser) {
        callback(mapFirebaseUser(fbUser));
      } else {
        callback(null);
      }
    });
  },
};
