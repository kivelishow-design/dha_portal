import { useState } from 'react';
import { FaIdCard, FaSearch } from 'react-icons/fa';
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
  warn: "dd6b20",
};

function Toast({ message, type, onClose }) {
  setTimeout(onClose, 4000);

  return (
    <div style={{
      position: 'fixed',
      top: 20,
      left: 20,
      background: type === 'success' ? '#38a169' : '#e53e3e',
      color: '#fff',
      padding: '14px 20px',
      borderRadius: 10,
      boxShadow: '0 8px 24px rgba(0,0,0,0.2)',
      zIndex: 10000,
      display: 'flex',
      alignItems: 'center',
      gap: 12,
      fontSize: 14,
      fontWeight: 500,
      animation: 'fadeUp 0.3s ease both',
      maxWidth: 400
    }}>
      <span style={{ fontSize: 18 }}>{type === 'success' ? '✓' : '✕'}</span>
      <span style={{ flex: 1 }}>{message}</span>
      <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer', fontSize: 18, padding: 0, opacity: 0.7 }}>×</button>
    </div>
  );
}

export default function AuthPage({ onTrack, onBackToJobs }) {
  const [idNo, setIdNo] = useState('');
  const [refNo, setRefNo] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState(null);

  const handleBack = () => {
    if (onBackToJobs) {
      onBackToJobs();
    }
  };

  const inputStyle = {
    width: '100%',
    padding: '12px 16px',
    border: `1.5px solid ${C.grayLight}`,
    borderRadius: 8,
    fontSize: 14,
    fontFamily: "'Outfit', sans-serif",
    marginBottom: 14,
    outline: 'none',
    transition: 'border-color 0.2s',
  };

  const iconInputStyle = {
    position: 'relative',
  };

  const iconStyle = () => ({
    position: 'absolute',
    left: 14,
    top: '50%',
    transform: 'translateY(-50%)',
    color: C.gray,
    fontSize: 14,
    pointerEvents: 'none',
  });

  const handleTrackById = async (e) => {
    e.preventDefault();
    setError('');

    const cleaned = idNo.replace(/\s/g, '');
    if (!/^\d{8,9}$/.test(cleaned)) {
      setError('ID number must be 8 or 9 digits');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`/api/track?idNo=${encodeURIComponent(cleaned)}`);
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Failed to track application');
      }

      if (onTrack) {
        onTrack(data.applications);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleTrackByRef = async (e) => {
    e.preventDefault();
    setError('');

    if (!refNo.trim()) {
      setError('Reference number is required');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`/api/track?refNo=${encodeURIComponent(refNo)}`);
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Failed to track application');
      }

      if (onTrack) {
        onTrack(data.applications);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: C.navy,
        padding: '2rem',
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: `linear-gradient(rgba(0,170,223,0.05) 1px,transparent 1px),linear-gradient(90deg,rgba(0,170,223,0.05) 1px,transparent 1px)`,
          backgroundSize: '48px 48px',
        }} />
        <div style={{
          position: 'absolute',
          left: 0,
          right: 0,
          height: 2,
          background: 'linear-gradient(90deg,transparent,rgba(0,170,223,0.3),transparent)',
          top: '50%',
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
            <img
              src={dhaLogo}
              alt="DHA"
              style={{ height: 70, marginBottom: '1rem', marginLeft: 'auto', marginRight: 'auto', display: 'block', objectFit: 'contain' }}
            />
            <div style={{
              background: C.navy,
              color: '#fff',
              fontSize: 10,
              fontWeight: 700,
              padding: '4px 12px',
              borderRadius: 20,
              display: 'inline-block',
              letterSpacing: '1px',
              marginBottom: '1rem',
              textAlign: 'center'
            }}>
              REPUBLIC OF KENYA
            </div>
            <h1 style={{ fontSize: 24, fontWeight: 700, color: C.navy, marginBottom: 8 }}>
              Track Application
            </h1>
            <p style={{ fontSize: 14, color: C.gray }}>
              Enter your ID number or reference number to track your application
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
              textAlign: 'center'
            }}>
              {error}
            </div>
          )}

          <div style={{ marginBottom: '1.5rem' }}>
            <div style={iconInputStyle}>
              <FaIdCard style={iconStyle()} />
              <input
                style={{ ...inputStyle, paddingLeft: 40 }}
                placeholder="National ID Number (8-9 digits)"
                value={idNo}
                onChange={e => setIdNo(e.target.value.replace(/\D/g, '').slice(0, 9))}
                maxLength={9}
              />
            </div>
            <button
              onClick={handleTrackById}
              disabled={loading || !idNo}
              style={{
                width: '100%',
                padding: 14,
                background: loading || !idNo ? C.gray : C.cyan,
                color: '#fff',
                border: 'none',
                borderRadius: 8,
                fontSize: 15,
                fontWeight: 600,
                cursor: loading || !idNo ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8
              }}
            >
              <FaSearch size={14} />
              Track by ID Number
            </button>
          </div>

          <div style={{
            textAlign: 'center',
            color: C.gray,
            fontSize: 13,
            marginBottom: '1.5rem'
          }}>
            OR
          </div>

          <div>
            <div style={iconInputStyle}>
              <FaSearch style={iconStyle()} />
              <input
                style={{ ...inputStyle, paddingLeft: 40 }}
                placeholder="Reference Number (e.g., DHA/CCSO/000001)"
                value={refNo}
                onChange={e => setRefNo(e.target.value)}
              />
            </div>
            <button
              onClick={handleTrackByRef}
              disabled={loading || !refNo.trim()}
              style={{
                width: '100%',
                padding: 14,
                background: loading || !refNo.trim() ? C.gray : C.navy,
                color: '#fff',
                border: 'none',
                borderRadius: 8,
                fontSize: 15,
                fontWeight: 600,
                cursor: loading || !refNo.trim() ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8
              }}
            >
              <FaSearch size={14} />
              Track by Reference Number
            </button>
          </div>

          <div style={{
            marginTop: '1rem',
            textAlign: 'center'
          }}>
            <button
              onClick={handleBack}
              style={{
                background: 'transparent',
                color: C.cyan,
                border: 'none',
                fontSize: 14,
                cursor: 'pointer',
                textDecoration: 'underline'
              }}
            >
              ← Back to Job Listings
            </button>
          </div>

          <div style={{
            marginTop: '1.5rem',
            paddingTop: '1rem',
            borderTop: '1px solid #e2e8f0',
            textAlign: 'center',
            fontSize: 11,
            color: C.gray
          }}>
            <p style={{ marginBottom: 4 }}>© 2026 Digital Health Agency, Kenya</p>
            <p>Applications are free of charge</p>
          </div>
        </div>
      </div>
    </>
  );
}