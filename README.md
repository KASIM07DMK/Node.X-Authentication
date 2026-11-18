# Node.X — Authentication Portal

> **One identity. Infinite possibilities.**
> Your digital world starts here.

---

## Overview

**Node.X** is a complete, modern authentication portal built with React 19, TypeScript, Vite, and Tailwind CSS v4. It features a premium dark-themed UI inspired by Google's clean authentication experience — but with its own distinctive identity: midnight black background, electric blue accents, hexagonal branding, and a minimal-futuristic design language.

---

## Features

### Authentication Flows
- **Sign In** — Email/username + password, Remember Me, inline validation
- **Google OAuth** — Simulated Google sign-in (pluggable with real OAuth)
- **Registration** — Full name, email, username, password with strength meter
- **Forgot Password** — Email reset link (token generated, shown in demo mode)
- **Password Reset** — Secure token-based reset with form validation
- **Email Verification** — Token-based email verification with demo shortcut

### Security
- Passwords hashed with **SHA-256 + salt** using the native `crypto.subtle` Web API (never stored in plain text)
- Session management via `localStorage` (remember me) and `sessionStorage`
- Sessions expire automatically (24h normal, 30d remember-me)
- Protected routes — dashboard only accessible when authenticated

### UX & Design
- Dark minimal aesthetic with blue glow accents
- Smooth entrance animations (`slideUp`, `fadeIn`, `float`)
- Password strength bar (5-tier visual indicator)
- Show/hide password toggle
- Form validation with per-field error messages
- Toast notifications (success / error / info / warning) with auto-dismiss
- Loading spinners on all async actions
- Confetti celebration on the dashboard 🎉

### Dashboard
- Welcome banner with user's first name
- Full profile card with avatar, badges, joined date, last login
- Stats grid: Security Score, Active Sessions, Connected Apps, Days Active
- Node.X Ecosystem apps (Drive, Mail, Vault)
- Account settings panel (Change Password, 2FA, Notifications, Privacy)
- User menu dropdown with sign-out

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | React 19 + TypeScript |
| Build Tool | Vite 8 |
| Styling | Tailwind CSS v4 + Custom CSS |
| Icons | Lucide React |
| Animations | CSS Keyframes + canvas-confetti |
| Auth Storage | Web Crypto API + localStorage/sessionStorage |
| Fonts | Inter (Google Fonts) |

---

## Project Structure

```
src/
├── components/
│   ├── AuthBrand.tsx          # Node.X logo + tagline header
│   ├── Dashboard.tsx          # Main user dashboard
│   ├── ForgotPasswordPage.tsx # Password reset request
│   ├── FormElements.tsx       # TextInput, Checkbox, PasswordStrengthBar
│   ├── LoginPage.tsx          # Sign-in form
│   ├── NodeXLogo.tsx          # SVG logo with hex + X design
│   ├── RegisterPage.tsx       # Account creation form
│   ├── ResetPasswordPage.tsx  # New password form
│   ├── ToastContainer.tsx     # Global notification toasts
│   └── VerifyEmailPage.tsx    # Email verification
├── contexts/
│   └── AuthContext.tsx        # Global auth state + all auth actions
├── services/
│   └── authService.ts        # Auth logic: hashing, sessions, tokens
├── types/
│   └── auth.ts               # TypeScript interfaces
├── App.tsx                   # Router (page-switcher)
├── main.tsx                  # Entry point
└── index.css                 # Design system (tokens, animations, components)
```

---

## Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev
# → http://localhost:5173

# Build for production
npm run build

# Preview production build
npm run preview
```

---

## Demo Usage

1. Open `http://localhost:5173`
2. Click **Create account** to register a new user
3. After registration, use the **Demo** banner on the verify-email page to simulate clicking the verification link
4. You'll land on the **Dashboard**
5. Click the user avatar (top-right) → **Sign Out**
6. Sign back in with your email/password
7. Test **Forgot Password** — a demo token link will appear on screen

---

## Upgrading to Real Firebase Auth

Replace `src/services/authService.ts` with Firebase calls:

```ts
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, sendPasswordResetEmail } from 'firebase/auth';
import { auth } from './firebase'; // your initialized Firebase app
```

The `AuthContext.tsx` interface stays the same — only the service layer changes.

---

## Brand

| Token | Value |
|---|---|
| Primary | `#0a0a0f` (Midnight Black) |
| Accent | `#2563eb` (Electric Blue) |
| Accent Glow | `rgba(37,99,235,0.35)` |
| Text | `#e8e8f0` |
| Muted | `#6b7280` |
| Success | `#10b981` |
| Error | `#ef4444` |
| Font | Inter |

---

*Node.X — Built for the next generation of digital identity.*
