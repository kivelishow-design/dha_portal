import { useState, useEffect } from 'react';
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
  warn: "#dd6b20",
};

const COUNTIES = [
  "Nairobi", "Mombasa", "Kisumu", "Nakuru", "Uasin Gishu", "Kiambu",
  "Machakos", "Kajiado", "Nyeri", "Meru", "Kisii", "Kakamega",
  "Kilifi", "Kwale", "Garissa", "Wajir", "Mandera", "Marsabit",
  "Isiolo", "Tharaka-Nithi", "Embu", "Kitui", "Makueni", "Nyandarua",
  "Laikipia", "Samburu", "Trans Nzoia", "West Pokot", "Elgeyo-Marakwet",
  "Nandi", "Baringo", "Kericho", "Bomet", "Siaya", "Homa Bay", "Migori",
  "Nyamira", "Vihiga", "Bungoma", "Busia", "Other"
];

function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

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

function ForgotPasswordModal({ onClose }) {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email || !validateEmail(email)) {
      setError('Please enter a valid email address');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });

      const contentType = res.headers.get('content-type') || '';
      const isJson = contentType.includes('application/json');

      if (!isJson) {
        const text = await res.text();
        throw new Error('Server error. Please check that the backend is running on port 5000.');
      }

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Failed to send reset link');
      }

      setSent(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      background: 'rgba(0,0,0,0.6)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
      padding: '1rem'
    }}>
      <div style={{
        background: '#fff',
        borderRadius: 16,
        padding: '2rem',
        width: '100%',
        maxWidth: 420,
        boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
      }}>
        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <img src={dhaLogo} alt="DHA" style={{ height: 50, marginBottom: '1rem' }} />
          <h2 style={{ fontSize: 20, fontWeight: 700, color: C.navy, marginBottom: 8 }}>Forgot Password?</h2>
          <p style={{ fontSize: 13, color: C.gray }}>
            {sent 
              ? 'Check your email for reset instructions'
              : 'Enter your email and we\'ll send you a link to reset your password'}
          </p>
        </div>

        {sent ? (
          <div style={{ textAlign: 'center' }}>
            <div style={{
              background: C.successLight,
              border: `1px solid ${C.success}`,
              borderRadius: 10,
              padding: '1.5rem',
              marginBottom: '1.5rem'
            }}>
              <div style={{ fontSize: 40, marginBottom: 10 }}>✓</div>
              <p style={{ color: C.success, fontWeight: 600 }}>Email Sent!</p>
              <p style={{ fontSize: 12, color: C.gray, marginTop: 8 }}>
                If an account exists with <strong>{email}</strong>, you will receive a password reset link.
              </p>
            </div>
            <button
              onClick={onClose}
              style={{
                background: C.cyan,
                color: '#fff',
                border: 'none',
                padding: '12px 24px',
                borderRadius: 8,
                cursor: 'pointer',
                fontSize: 14,
                fontWeight: 600,
                width: '100%'
              }}
            >
              Back to Sign In
            </button>
          </div>
        ) : (
          <>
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
            <form onSubmit={handleSubmit}>
              <div style={{ marginBottom: '1.5rem' }}>
                <input
                  type="email"
                  placeholder="Enter your email address"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '14px 16px',
                    border: `1.5px solid ${C.grayLight}`,
                    borderRadius: 8,
                    fontSize: 14,
                    outline: 'none'
                  }}
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                style={{
                  width: '100%',
                  padding: 14,
                  background: loading ? C.gray : C.cyan,
                  color: '#fff',
                  border: 'none',
                  borderRadius: 8,
                  fontSize: 15,
                  fontWeight: 600,
                  cursor: loading ? 'not-allowed' : 'pointer',
                  marginBottom: '1rem'
                }}
              >
                {loading ? 'Sending...' : 'Send Reset Link'}
              </button>
            </form>
            <button
              onClick={onClose}
              style={{
                width: '100%',
                padding: 12,
                background: 'transparent',
                color: C.gray,
                border: `1px solid ${C.grayLight}`,
                borderRadius: 8,
                cursor: 'pointer',
                fontSize: 14
              }}
            >
              Cancel
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export default function AuthPage({ mode }) {
  const { login, register } = useAuth();
  const [view, setView] = useState(mode === 'login' ? 'login' : 'register');
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [emailFocused, setEmailFocused] = useState(false);
  const [emailValid, setEmailValid] = useState(null);

  const [form, setForm] = useState({
    email: '',
    password: '',
    firstName: '',
    surname: '',
    idNo: '',
    phone: '',
    county: '',
    gender: ''
  });

  const passwordReqs = checkPasswordRequirements(form.password);
  const allPasswordReqsMet = Object.values(passwordReqs).every(Boolean);

  const handleEmailChange = (e) => {
    const val = e.target.value;
    setForm({ ...form, email: val });
    if (val && emailFocused) {
      setEmailValid(validateEmail(val));
    }
  };

  const handleEmailBlur = () => {
    setEmailFocused(false);
    if (form.email) {
      setEmailValid(validateEmail(form.email));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (view === 'register') {
      if (!form.email || !validateEmail(form.email)) {
        setError('Please enter a valid email address');
        return;
      }
      if (!allPasswordReqsMet) {
        setError('Please meet all password requirements');
        return;
      }
      if (!form.firstName || !form.surname) {
        setError('First name and surname are required');
        return;
      }
    } else {
      if (!form.email || !form.password) {
        setError('Email and password are required');
        return;
      }
    }

    setLoading(true);
    try {
      if (view === 'login') {
        await login(form.email, form.password);
      } else {
        await register(form);
        setSuccess('Account created successfully! You can now apply for jobs.');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    width: '100%',
    padding: '12px 16px',
    border: `1.5px solid ${emailValid === false ? C.danger : C.grayLight}`,
    borderRadius: 8,
    fontSize: 14,
    fontFamily: "'Outfit', sans-serif",
    marginBottom: 14,
    outline: 'none',
    transition: 'border-color 0.2s',
  };

  return (
    <>
      {showForgotPassword && (
        <ForgotPasswordModal onClose={() => setShowForgotPassword(false)} />
      )}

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
              style={{ height: 70, marginBottom: '1rem', objectFit: 'contain' }}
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
              marginBottom: '1rem'
            }}>
              REPUBLIC OF KENYA
            </div>
            <h1 style={{ fontSize: 24, fontWeight: 700, color: C.navy, marginBottom: 8 }}>
              {view === 'login' ? 'Welcome Back' : 'Create Account'}
            </h1>
            <p style={{ fontSize: 14, color: C.gray }}>
              {view === 'login' ? 'Sign in to access your applications' : 'Register to start applying for jobs'}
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

          {success && (
            <div style={{
              background: C.successLight,
              border: '1px solid #9ae6b4',
              color: '#276749',
              padding: '12px',
              borderRadius: 8,
              fontSize: 13,
              marginBottom: 16,
              textAlign: 'center'
            }}>
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {view === 'register' && (
              <>
                <div style={{ marginBottom: 14 }}>
                  <label style={{ fontSize: 12, fontWeight: 600, color: C.gray, display: 'block', marginBottom: 6 }}>
                    First Name <span style={{ color: C.danger }}>*</span>
                  </label>
                  <input
                    style={inputStyle}
                    placeholder="Enter your first name"
                    value={form.firstName}
                    onChange={e => setForm({ ...form, firstName: e.target.value })}
                    required
                  />
                </div>
                <div style={{ marginBottom: 14 }}>
                  <label style={{ fontSize: 12, fontWeight: 600, color: C.gray, display: 'block', marginBottom: 6 }}>
                    Surname <span style={{ color: C.danger }}>*</span>
                  </label>
                  <input
                    style={inputStyle}
                    placeholder="Enter your surname"
                    value={form.surname}
                    onChange={e => setForm({ ...form, surname: e.target.value })}
                    required
                  />
                </div>
                <div style={{ marginBottom: 14 }}>
                  <label style={{ fontSize: 12, fontWeight: 600, color: C.gray, display: 'block', marginBottom: 6 }}>
                    National ID / Passport No.
                  </label>
                  <input
                    style={inputStyle}
                    placeholder="Enter your ID number"
                    value={form.idNo}
                    onChange={e => setForm({ ...form, idNo: e.target.value })}
                  />
                </div>
                <div style={{ marginBottom: 14 }}>
                  <label style={{ fontSize: 12, fontWeight: 600, color: C.gray, display: 'block', marginBottom: 6 }}>
                    Phone Number
                  </label>
                  <input
                    style={inputStyle}
                    type="tel"
                    placeholder="+254 7XX XXX XXX"
                    value={form.phone}
                    onChange={e => setForm({ ...form, phone: e.target.value })}
                  />
                </div>
                <div style={{ marginBottom: 14 }}>
                  <label style={{ fontSize: 12, fontWeight: 600, color: C.gray, display: 'block', marginBottom: 6 }}>
                    County
                  </label>
                  <select
                    style={inputStyle}
                    value={form.county}
                    onChange={e => setForm({ ...form, county: e.target.value })}
                  >
                    <option value="">Select County</option>
                    {COUNTIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div style={{ marginBottom: 14 }}>
                  <label style={{ fontSize: 12, fontWeight: 600, color: C.gray, display: 'block', marginBottom: 6 }}>
                    Gender
                  </label>
                  <select
                    style={inputStyle}
                    value={form.gender}
                    onChange={e => setForm({ ...form, gender: e.target.value })}
                  >
                    <option value="">Select Gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Prefer not to say">Prefer not to say</option>
                  </select>
                </div>
              </>
            )}

            <div style={{ marginBottom: 14 }}>
              <label style={{ fontSize: 12, fontWeight: 600, color: C.gray, display: 'block', marginBottom: 6 }}>
                Email Address <span style={{ color: C.danger }}>*</span>
              </label>
              <input
                style={{
                  ...inputStyle,
                  borderColor: emailValid === false ? C.danger : C.grayLight
                }}
                type="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={handleEmailChange}
                onFocus={() => setEmailFocused(true)}
                onBlur={handleEmailBlur}
                required
              />
              {emailValid === false && (
                <div style={{ color: C.danger, fontSize: 11, marginTop: -10, marginBottom: 10 }}>
                  Please enter a valid email address
                </div>
              )}
            </div>

            <div style={{ marginBottom: 14 }}>
              <label style={{ fontSize: 12, fontWeight: 600, color: C.gray, display: 'block', marginBottom: 6 }}>
                Password <span style={{ color: C.danger }}>*</span>
              </label>
              <input
                style={inputStyle}
                type="password"
                placeholder="Enter your password"
                value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
                required
              />
            </div>

            {view === 'register' && form.password && (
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
                  <span>{passwordReqs.length ? '✓' : '○'}</span>
                  <span>At least 8 characters</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4, color: passwordReqs.upper ? C.success : C.gray }}>
                  <span>{passwordReqs.upper ? '✓' : '○'}</span>
                  <span>One uppercase letter (A-Z)</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4, color: passwordReqs.lower ? C.success : C.gray }}>
                  <span>{passwordReqs.lower ? '✓' : '○'}</span>
                  <span>One lowercase letter (a-z)</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8, color: passwordReqs.number ? C.success : C.gray }}>
                  <span>{passwordReqs.number ? '✓' : '○'}</span>
                  <span>One number (0-9)</span>
                </div>
                <div style={{ fontWeight: 600, color: getPasswordStrengthColor(getPasswordStrength(form.password)) }}>
                  Strength: {getPasswordStrength(form.password)}
                </div>
              </div>
            )}

            {view === 'login' && (
              <div style={{ textAlign: 'right', marginBottom: 16 }}>
                <button
                  type="button"
                  onClick={() => setShowForgotPassword(true)}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: C.cyan,
                    cursor: 'pointer',
                    fontSize: 13,
                    textDecoration: 'underline'
                  }}
                >
                  Forgot Password?
                </button>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              style={{
                width: '100%',
                padding: 14,
                background: loading ? C.gray : C.cyan,
                color: '#fff',
                border: 'none',
                borderRadius: 8,
                fontSize: 15,
                fontWeight: 600,
                cursor: loading ? 'not-allowed' : 'pointer',
                transition: 'all 0.2s'
              }}
            >
              {loading ? 'Please wait...' : (view === 'login' ? 'Sign In' : 'Create Account')}
            </button>
          </form>

          <div style={{
            marginTop: '1.5rem',
            textAlign: 'center',
            fontSize: 13,
            color: C.gray
          }}>
            {view === 'login' ? (
              <>
                Don't have an account?{' '}
                <span
                  style={{ color: C.cyan, cursor: 'pointer', textDecoration: 'underline', fontWeight: 600 }}
                  onClick={() => { setView('register'); setError(''); }}
                >
                  Register
                </span>
              </>
            ) : (
              <>
                Already have an account?{' '}
                <span
                  style={{ color: C.cyan, cursor: 'pointer', textDecoration: 'underline', fontWeight: 600 }}
                  onClick={() => { setView('login'); setError(''); }}
                >
                  Sign In
                </span>
              </>
            )}
          </div>

          <div style={{
            marginTop: '1.5rem',
            paddingTop: '1rem',
            borderTop: '1px solid #e2e8f0',
            textAlign: 'center',
            fontSize: 11,
            color: C.gray
          }}>
            <p style={{ marginBottom: 4 }}>© 2025 Digital Health Agency, Kenya</p>
            <p>Applications are free of charge</p>
          </div>
        </div>
      </div>
    </>
  );
}
