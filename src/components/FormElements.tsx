import { useState } from 'react';
import { Eye, EyeOff, Mail, Lock, User, AlertCircle } from 'lucide-react';

// --- Password Strength ---
export function getPasswordStrength(pw: string): { score: number; label: string } {
  let score = 0;
  if (pw.length >= 8)  score++;
  if (pw.length >= 12) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  const labels = ['', 'Weak', 'Fair', 'Good', 'Strong', 'Very Strong'];
  return { score, label: labels[score] || '' };
}

export function PasswordStrengthBar({ password }: { password: string }) {
  const { score, label } = getPasswordStrength(password);
  if (!password) return null;

  const colors = ['', 'weak', 'fair', 'good', 'strong', 'strong'];
  const textColors: Record<string, string> = {
    weak: 'var(--nodex-error)', fair: 'var(--nodex-warning)',
    good: '#22c55e', strong: 'var(--nodex-success)',
  };

  return (
    <div>
      <div className="strength-bar">
        {[1,2,3,4,5].map(i => (
          <div
            key={i}
            className={`strength-segment ${i <= score ? colors[score] : ''}`}
          />
        ))}
      </div>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 4 }}>
        <span style={{ fontSize: 11, color: textColors[colors[score]] || 'var(--nodex-muted)', fontWeight: 600 }}>
          {label}
        </span>
      </div>
    </div>
  );
}

// --- Text Input ---
interface TextInputProps {
  type?: 'text' | 'email' | 'password';
  placeholder?: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  icon?: 'mail' | 'lock' | 'user';
  autoComplete?: string;
  disabled?: boolean;
  showPasswordToggle?: boolean;
  showStrength?: boolean;
}

const iconMap = {
  mail: <Mail size={16} />,
  lock: <Lock size={16} />,
  user: <User size={16} />,
};

export function TextInput({
  type = 'text', placeholder, value, onChange, error,
  icon, autoComplete, disabled, showPasswordToggle, showStrength,
}: TextInputProps) {
  const [showPw, setShowPw] = useState(false);
  const isPassword = type === 'password';
  const inputType = isPassword ? (showPw ? 'text' : 'password') : type;

  return (
    <div className="nx-input-wrapper">
      {icon && (
        <span className="nx-input-icon" style={{ left: 14 }}>
          {iconMap[icon]}
        </span>
      )}
      <input
        type={inputType}
        placeholder={placeholder}
        value={value}
        onChange={e => onChange(e.target.value)}
        className={`nx-input${error ? ' error' : ''}${icon ? ' has-icon' : ''}`}
        style={showPasswordToggle ? { paddingRight: 46 } : {}}
        autoComplete={autoComplete}
        disabled={disabled}
        spellCheck={false}
      />
      {isPassword && showPasswordToggle && (
        <button
          type="button"
          className="nx-input-eye"
          onClick={() => setShowPw(p => !p)}
          aria-label={showPw ? 'Hide password' : 'Show password'}
        >
          {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      )}
      {error && (
        <p className="nx-error-msg">
          <AlertCircle size={12} /> {error}
        </p>
      )}
      {showStrength && isPassword && <PasswordStrengthBar password={value} />}
    </div>
  );
}

// --- Checkbox ---
interface CheckboxProps {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
}

export function Checkbox({ checked, onChange, label }: CheckboxProps) {
  return (
    <label className="nx-checkbox-wrapper">
      <input
        type="checkbox"
        className="nx-checkbox"
        checked={checked}
        onChange={e => onChange(e.target.checked)}
      />
      <span style={{ fontSize: 14, color: 'var(--nodex-muted)', cursor: 'pointer' }}>{label}</span>
    </label>
  );
}
