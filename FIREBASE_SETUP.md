# Firebase Configuration Guide for Node.X Identity Portal

Node.X is architected with a **Dual-Engine Authentication System**:

1. **Zero-Dependency Native WebCrypto Engine (Default)**
   - SHA-256 salted password hashing using standard browser `crypto.subtle`
   - Works 100% out-of-the-box in any browser without needing credentials
   - Persistent `localStorage` / `sessionStorage` sessions and token lifecycles

2. **Official Google Firebase Cloud Authentication Engine (Production)**
   - Real-time cloud user accounts in Firebase Console
   - Official Google Sign-In OAuth popup dialog
   - Automatic dispatch of password reset emails and email verification links
   - Real-time `onAuthStateChanged` listeners

---

## Activating Real Firebase Cloud Auth

### Option A: Via the In-App UI (Instant)
1. Open the Node.X portal at `http://localhost:5173`
2. Click the **Engine: WebCrypto / Firebase Cloud · Configure** pill button at the top of the login card or dashboard navigation bar.
3. Paste your Firebase credentials or click **Paste firebaseConfig JSON**.
4. Click **Save & Activate Cloud**. Node.X immediately initializes the Firebase SDK and begins verifying accounts against your Firebase project in real time.

### Option B: Via Environment Variables (`.env`)
Create a `.env` file in the root of the project with:

```env
VITE_FIREBASE_API_KEY=your_api_key_here
VITE_FIREBASE_PROJECT_ID=your_project_id_here
VITE_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
VITE_FIREBASE_STORAGE_BUCKET=your_project_id.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

Restart the dev server (`npm run dev`) and Node.X will auto-detect the credentials.
