import { useMemo, useState } from 'react';
import dhaLogo from './dha-logo.png';

const C = {
  cyan: "#00AADF",
  cyanDark: "#0088b8",
  navy: "#0d1b2a",
  gray: "#64748b",
  grayLight: "#e2e8f0",
  offWhite: "#f7fafc",
  success: "#38a169",
  successLight: "#f0fff4",
  danger: "#e53e3e",
  dangerLight: "#fff5f5",
  warn: "#dd6b20",
};

function checkPasswordRequirements(password) {
  return {
    length: password && password.length >= 8,
    upper: /[A-Z]/.test(password || ''),
    lower: /[a-z]/.test(password || ''),
    number: /[0-9]/.test(password || ''),
  };
}

function getPasswordStrength(password) {
  const reqs = checkPasswordRequirements(password);
  const met = Object.values(reqs).filter(Boolean).length;
  if (met <= 1) return 'Weak';
  if (met <= 3) return 'Medium';
  return 'Strong';
}

function getPasswordStrengthColor(strength) {
  if (strength === 'Weak') return C.danger;
  if (strength === 'Medium') return C.warn;
  return C.success;
}

export default function ResetPassword() {
  const token = useMemo(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('token') || '';
  }, []);

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const strength = getPasswordStrength(newPassword);
  const reqs = checkPasswordRequirements(newPassword);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!token) {
      setError('Reset link is invalid or missing token. Please request a new one.');
      return;
    }

    if (!newPassword) {
      setError('Please enter a new password');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, newPassword })
      });

      const contentType = res.headers.get('content-type') || '';
      const isJson = contentType.includes('application/json');
      const data = isJson ? await res.json() : null;
      if (!res.ok) {
        if (data?.message) throw new Error(data.message);
        const text = isJson ? '' : await res.text();
        const snippet = (text || '').slice(0, 300);
        throw new Error(
          `Password reset failed (status ${res.status}). ` +
          (snippet
            ? `Server returned non-JSON response starting with: ${JSON.stringify(snippet)}`
            : 'Please confirm the backend server is running and proxy is configured.')
        );
      }

      setSuccess(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: C.offWhite, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
      <div style={{ width: '100%', maxWidth: 460, background: '#fff', borderRadius: 16, border: `1px solid ${C.grayLight}`, boxShadow: '0 20px 60px rgba(0,0,0,0.08)', padding: '2rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <img src={dhaLogo} alt="DHA" style={{ height: 50, marginBottom: '0.75rem' }} />
          <h2 style={{ fontSize: 20, fontWeight: 800, color: C.navy, marginBottom: 6 }}>Reset Password</h2>
          <p style={{ fontSize: 13, color: C.gray }}>Set a new password for your account.</p>
        </div>

        {success ? (
          <div style={{ background: C.successLight, border: `1px solid ${C.success}`, borderRadius: 10, padding: '1.25rem', textAlign: 'center' }}>
            <div style={{ fontSize: 40, marginBottom: 10 }}>✓</div>
            <div style={{ color: C.success, fontWeight: 700, marginBottom: 6 }}>Password Updated</div>
            <div style={{ fontSize: 12, color: C.gray, marginBottom: 14 }}>You can now go back and sign in with your new password.</div>
            <button
              onClick={() => { window.location.href = '/'; }}
              style={{ background: C.cyan, color: '#fff', border: 'none', padding: '10px 16px', borderRadius: 8, cursor: 'pointer', fontWeight: 700 }}
            >
              Go to Sign In
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            {error && (
              <div style={{ background: C.dangerLight, border: `1px solid ${C.danger}`, borderRadius: 10, padding: '0.9rem', color: C.danger, fontSize: 12, marginBottom: '1rem' }}>
                {error}
              </div>
            )}

            <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: C.navy, marginBottom: 6 }}>New Password</label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: `1.5px solid ${C.grayLight}`, outline: 'none', marginBottom: 10 }}
              placeholder="Enter new password"
            />

            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
              <div style={{ fontSize: 11, color: C.gray }}>Strength:</div>
              <div style={{ fontSize: 11, fontWeight: 700, color: getPasswordStrengthColor(strength) }}>{strength}</div>
            </div>

            <div style={{ border: `1px solid ${C.grayLight}`, borderRadius: 10, padding: '0.75rem', marginBottom: 12 }}>
              <div style={{ fontSize: 11, color: reqs.length ? C.success : C.gray, marginBottom: 4 }}>At least 8 characters</div>
              <div style={{ fontSize: 11, color: reqs.upper ? C.success : C.gray, marginBottom: 4 }}>One uppercase letter</div>
              <div style={{ fontSize: 11, color: reqs.lower ? C.success : C.gray, marginBottom: 4 }}>One lowercase letter</div>
              <div style={{ fontSize: 11, color: reqs.number ? C.success : C.gray }}>One number</div>
            </div>

            <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: C.navy, marginBottom: 6 }}>Confirm Password</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: `1.5px solid ${C.grayLight}`, outline: 'none', marginBottom: 16 }}
              placeholder="Confirm new password"
            />

            <button
              type="submit"
              disabled={loading}
              style={{ width: '100%', background: loading ? '#94a3b8' : C.cyan, color: '#fff', border: 'none', padding: '12px 16px', borderRadius: 10, cursor: loading ? 'not-allowed' : 'pointer', fontWeight: 800 }}
            >
              {loading ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
