import { useState } from 'react';
import { FaLock, FaCheck, FaTimes } from 'react-icons/fa';
import { MdVisibility, MdVisibilityOff } from 'react-icons/md';
import { useAuth } from './AuthContext';
import dhaLogo from './dha-logo.png';

const C = {
  cyan: "#00AADF",
  cyanDark: "#0088b8",
  cyanLight: "#e6f7fd",
  navy: "#0d1b2a",
  navyLight: "#1a2f45",
  offWhite: "#f7fafc",
  gray: "#64748b",
  grayLight: "#e2e8f0",
  grayUltra: "#f1f5f9",
  success: "#38a169",
  successLight: "#f0fff4",
  danger: "#e53e3e",
  dangerLight: "#fff5f5",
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
  if (strength === 'Medium') return '#dd6b20';
  return C.success;
}

export default function ChangePassword({ onComplete }) {
  const { token } = useAuth();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const passwordReqs = checkPasswordRequirements(newPassword);
  const allReqsMet = Object.values(passwordReqs).every(Boolean);
  const passwordsMatch = newPassword && confirmPassword && newPassword === confirmPassword;
  const canSubmit = currentPassword && allReqsMet && passwordsMatch && !loading;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (!allReqsMet) {
      setError('Please meet all password requirements');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          currentPassword,
          newPassword,
          confirmPassword
        })
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Failed to change password');
      }

      setSuccess('Password changed successfully! Redirecting...');
      setTimeout(() => onComplete(), 1500);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: C.navy,
      padding: '2rem'
    }}>
      <div style={{
        position: 'absolute',
        inset: 0,
        backgroundImage: `linear-gradient(rgba(0,170,223,0.05) 1px,transparent 1px),linear-gradient(90deg,rgba(0,170,223,0.05) 1px,transparent 1px)`,
        backgroundSize: '48px 48px',
      }} />

      <div style={{
        background: '#fff',
        borderRadius: 20,
        padding: '2.5rem',
        width: '100%',
        maxWidth: 480,
        boxShadow: '0 25px 80px rgba(0,0,0,0.4)',
        position: 'relative',
        zIndex: 1
      }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <img src={dhaLogo} alt="DHA" style={{ height: 60, marginBottom: '1rem' }} />
          <div style={{
            background: '#fff3cd',
            border: '1px solid #ffc107',
            color: '#856404',
            fontSize: 13,
            padding: '12px 16px',
            borderRadius: 10,
            marginBottom: '1rem'
          }}>
            <strong>Password Change Required</strong><br />
            You must change your password before continuing.
          </div>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: C.navy, marginBottom: 8 }}>
            Change Your Password
          </h1>
          <p style={{ fontSize: 14, color: C.gray }}>
            Create a new secure password for your account
          </p>
        </div>

        {error && (
          <div style={{
            background: C.dangerLight,
            border: '1px solid #feb2b2',
            color: C.danger,
            padding: '12px',
            borderRadius: 8,
            fontSize: 13,
            marginBottom: 16,
            textAlign: 'center',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8
          }}>
            <FaTimes /> {error}
          </div>
        )}

        {success && (
          <div style={{
            background: C.successLight,
            border: '1px solid #9ae6b4',
            color: '#276749',
            padding: '12px',
            borderRadius: 8,
            fontSize: 13,
            marginBottom: 16,
            textAlign: 'center',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8
          }}>
            <FaCheck /> {success}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: 16 }}>
            <label style={{ fontSize: 12, fontWeight: 600, color: C.gray, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 6, display: 'block' }}>
              Current Password
            </label>
            <div style={{ position: 'relative' }}>
              <FaLock style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: C.gray }} />
              <input
                style={{ width: '100%', padding: '12px 45px 12px 40px', border: '1.5px solid #e2e8f0', borderRadius: 8, fontSize: 14, outline: 'none' }}
                type={showCurrent ? 'text' : 'password'}
                placeholder="Enter current password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
              />
              <button
                type="button"
                onClick={() => setShowCurrent(!showCurrent)}
                style={{
                  position: 'absolute',
                  right: 14,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: C.gray,
                  padding: 4
                }}
              >
                {showCurrent ? <MdVisibilityOff size={18} /> : <MdVisibility size={18} />}
              </button>
            </div>
          </div>

          <div style={{ marginBottom: 16 }}>
            <label style={{ fontSize: 12, fontWeight: 600, color: C.gray, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 6, display: 'block' }}>
              New Password
            </label>
            <div style={{ position: 'relative' }}>
              <FaLock style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: C.gray }} />
              <input
                style={{ width: '100%', padding: '12px 45px 12px 40px', border: '1.5px solid #e2e8f0', borderRadius: 8, fontSize: 14, outline: 'none' }}
                type={showNew ? 'text' : 'password'}
                placeholder="Enter new password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
              <button
                type="button"
                onClick={() => setShowNew(!showNew)}
                style={{
                  position: 'absolute',
                  right: 14,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: C.gray,
                  padding: 4
                }}
              >
                {showNew ? <MdVisibilityOff size={18} /> : <MdVisibility size={18} />}
              </button>
            </div>
          </div>

          {newPassword && (
            <div style={{
              background: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: 8,
              padding: 12,
              marginBottom: 16,
              fontSize: 12
            }}>
              <div style={{ fontWeight: 600, marginBottom: 8, color: C.navy }}>Password Requirements:</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4, color: passwordReqs.length ? C.success : C.gray }}>
                {passwordReqs.length ? <FaCheck size={12} /> : <FaTimes size={12} />}
                <span>At least 8 characters</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4, color: passwordReqs.upper ? C.success : C.gray }}>
                {passwordReqs.upper ? <FaCheck size={12} /> : <FaTimes size={12} />}
                <span>One uppercase letter (A-Z)</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4, color: passwordReqs.lower ? C.success : C.gray }}>
                {passwordReqs.lower ? <FaCheck size={12} /> : <FaTimes size={12} />}
                <span>One lowercase letter (a-z)</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8, color: passwordReqs.number ? C.success : C.gray }}>
                {passwordReqs.number ? <FaCheck size={12} /> : <FaTimes size={12} />}
                <span>One number (0-9)</span>
              </div>
              {confirmPassword && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: passwordsMatch ? C.success : C.danger }}>
                  {passwordsMatch ? <FaCheck size={12} /> : <FaTimes size={12} />}
                  <span>Passwords match</span>
                </div>
              )}
              <div style={{ fontWeight: 600, color: getPasswordStrengthColor(getPasswordStrength(newPassword)), marginTop: 8 }}>
                Strength: {getPasswordStrength(newPassword)}
              </div>
            </div>
          )}

          <div style={{ marginBottom: 24 }}>
            <label style={{ fontSize: 12, fontWeight: 600, color: C.gray, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 6, display: 'block' }}>
              Confirm New Password
            </label>
            <div style={{ position: 'relative' }}>
              <FaLock style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: C.gray }} />
              <input
                style={{ width: '100%', padding: '12px 45px 12px 40px', border: `1.5px solid ${confirmPassword && !passwordsMatch ? C.danger : '#e2e8f0'}`, borderRadius: 8, fontSize: 14, outline: 'none' }}
                type={showConfirm ? 'text' : 'password'}
                placeholder="Confirm new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
              <button
                type="button"
                onClick={() => setShowConfirm(!showConfirm)}
                style={{
                  position: 'absolute',
                  right: 14,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: C.gray,
                  padding: 4
                }}
              >
                {showConfirm ? <MdVisibilityOff size={18} /> : <MdVisibility size={18} />}
              </button>
            </div>
            {confirmPassword && !passwordsMatch && (
              <div style={{ color: C.danger, fontSize: 11, marginTop: 4 }}>Passwords do not match</div>
            )}
          </div>

          <button
            type="submit"
            disabled={!canSubmit}
            style={{
              width: '100%',
              padding: 14,
              background: canSubmit ? C.cyan : '#94a3b8',
              color: '#fff',
              border: 'none',
              borderRadius: 8,
              fontSize: 15,
              fontWeight: 600,
              cursor: canSubmit ? 'pointer' : 'not-allowed',
              transition: 'all 0.2s'
            }}
          >
            {loading ? 'Changing Password...' : 'Change Password'}
          </button>
        </form>

        <div style={{
          marginTop: '1.5rem',
          paddingTop: '1rem',
          borderTop: '1px solid #e2e8f0',
          textAlign: 'center',
          fontSize: 11,
          color: C.gray
        }}>
          <p>© 2026 Digital Health Agency, Kenya</p>
        </div>
      </div>
    </div>
  );
}
