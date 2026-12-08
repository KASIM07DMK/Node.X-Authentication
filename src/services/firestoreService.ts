import { getFirestore, doc, getDoc, setDoc, onSnapshot } from 'firebase/firestore';
import type { Firestore } from 'firebase/firestore';
import { getFirebaseInstances } from './firebaseAuthService';

export interface UserSettings {
  twoFA: {
    enabled: boolean;
    method: 'app' | 'sms' | 'email';
    backupCodesViewed: boolean;
    setupComplete: boolean;
  };
  notifications: {
    emailSecurity: boolean;
    emailNewsletter: boolean;
    emailProductUpdates: boolean;
    pushBrowser: boolean;
    pushMobile: boolean;
    loginAlerts: boolean;
    weeklyDigest: boolean;
  };
  privacy: {
    profileVisible: boolean;
    activityTracking: boolean;
    personalisedAds: boolean;
    shareUsageData: boolean;
    thirdPartyIntegrations: boolean;
    dataRetentionDays: 30 | 90 | 365;
  };
  ecosystem: {
    drive: boolean;
    mail: boolean;
    vault: boolean;
  };
}

export const DEFAULT_USER_SETTINGS: UserSettings = {
  twoFA: { enabled: false, method: 'app', backupCodesViewed: false, setupComplete: false },
  notifications: {
    emailSecurity: true,
    emailNewsletter: false,
    emailProductUpdates: true,
    pushBrowser: false,
    pushMobile: false,
    loginAlerts: true,
    weeklyDigest: false,
  },
  privacy: {
    profileVisible: true,
    activityTracking: true,
    personalisedAds: false,
    shareUsageData: false,
    thirdPartyIntegrations: true,
    dataRetentionDays: 90,
  },
  ecosystem: { drive: false, mail: false, vault: false },
};

const SETTINGS_LOCAL_KEY = 'nodex_user_settings';

let firestoreInstance: Firestore | null = null;

export function getFirestoreInstance(): Firestore | null {
  const instances = getFirebaseInstances();
  if (!instances) return null;
  try {
    if (!firestoreInstance) {
      firestoreInstance = getFirestore(instances.app);
    }
    return firestoreInstance;
  } catch (err) {
    console.warn('Firestore initialization warning:', err);
    return null;
  }
}

export const firestoreService = {
  loadLocal(userId: string): UserSettings {
    try {
      const raw = localStorage.getItem(`${SETTINGS_LOCAL_KEY}_${userId}`);
      if (raw) return JSON.parse(raw);
    } catch {
      // ignore
    }
    return DEFAULT_USER_SETTINGS;
  },

  saveLocal(userId: string, s: UserSettings) {
    try {
      localStorage.setItem(`${SETTINGS_LOCAL_KEY}_${userId}`, JSON.stringify(s));
    } catch {
      // ignore
    }
  },

  async loadSettings(userId: string): Promise<UserSettings> {
    const local = this.loadLocal(userId);
    const db = getFirestoreInstance();
    if (!db || !userId) return local;

    try {
      const ref = doc(db, 'users', userId, 'settings', 'account');
      const snap = await getDoc(ref);
      if (snap.exists()) {
        const cloudData = snap.data() as UserSettings;
        this.saveLocal(userId, cloudData);
        return cloudData;
      }
    } catch (err) {
      console.warn('Could not read from Cloud Firestore, falling back to local cache:', err);
    }
    return local;
  },

  async saveSettings(userId: string, s: UserSettings): Promise<void> {
    this.saveLocal(userId, s);
    const db = getFirestoreInstance();
    if (!db || !userId) return;

    try {
      const ref = doc(db, 'users', userId, 'settings', 'account');
      await setDoc(ref, s, { merge: true });
    } catch (err) {
      console.warn('Could not sync to Cloud Firestore:', err);
    }
  },

  subscribeSettings(userId: string, onUpdate: (s: UserSettings) => void): () => void {
    const db = getFirestoreInstance();
    if (!db || !userId) return () => {};

    try {
      const ref = doc(db, 'users', userId, 'settings', 'account');
      return onSnapshot(
        ref,
        snapshot => {
          if (snapshot.exists()) {
            const data = snapshot.data() as UserSettings;
            this.saveLocal(userId, data);
            onUpdate(data);
          }
        },
        error => {
          console.warn('Firestore real-time subscription error:', error);
        }
      );
    } catch (err) {
      console.warn('Could not establish Firestore subscription:', err);
      return () => {};
    }
  },
};
