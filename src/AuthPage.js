import { useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { FaUser, FaEnvelope, FaLock, FaPhone, FaMapMarkerAlt, FaGenderless, FaIdCard } from 'react-icons/fa';
import { MdVisibility, MdVisibilityOff } from 'react-icons/md';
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
  "Mombasa", "Kwale", "Kilifi", "Tana River", "Lamu", "Taita-Taveta",
  "Garissa", "Wajir", "Mandera", "Marsabit", "Isiolo", "Meru",
  "Tharaka-Nithi", "Embu", "Kitui", "Machakos", "Makueni", "Nyandarua",
  "Nyeri", "Kirinyaga", "Murang'a", "Kiambu", "Turkana", "West Pokot",
  "Samburu", "Trans Nzoia", "Uasin Gishu", "Elgeyo-Marakwet", "Nandi",
  "Baringo", "Laikipia", "Nakuru", "Narok", "Kajiado", "Kericho",
  "Bomet", "Kakamega", "Vihiga", "Bungoma", "Busia", "Siaya",
  "Kisumu", "Homa Bay", "Migori", "Kisii", "Nyamira", "Nairobi"
];

const SUBCOUNTIES = {
  "Mombasa": ["Likoni", "Mvita", "Changamwe", "Jomvu", "Kisauni", "Nyali"],
  "Kwale": ["Ganze", "Kaloleni", "Kilifi North", "Kilifi South", "Magarini", "Malindi", "Rabai", "Matuga", "Msambweni", "Kinango", "Lunga Lunga"],
  "Kilifi": ["Chonyi", "Ganze", "Kaloleni", "Kauma", "Kilifi North", "Kilifi South", "Magarini", "Malindi", "Rabai"],
  "Tana River": ["Bura", "Galole", "Garsen"],
  "Lamu": ["Lamu West", "Lamu East"],
  "Taita-Taveta": ["Taveta", "Wundanyi", "Mwatate", "Voi"],
  "Garissa": ["Daadab", "Fafi", "Garissa Township", "Hulugho", "Ijara", "Lagdera", "Balambala"],
  "Wajir": ["Wajir East", "Wajir West", "Wajir North", "Wajir South", "Eldas", "Tarbaj"],
  "Mandera": ["Mandera East", "Mandera West", "Banisa", "Mandera North", "Lafey", "Mandera Central", "Kutullo", "Arabia", "Kiliwehiri"],
  "Marsabit": ["Marsabit Central", "Marsabit North", "Marsabit South", "Laisamis", "Moyale"],
  "Isiolo": ["Isiolo", "Merti", "Garbatulla"],
  "Meru": ["Buuri East", "Buuri West", "Igembe North", "Igembe South", "Igembe Central", "Imenti North", "Imenti South", "Imenti Central", "Tigania East", "Tigania West"],
  "Tharaka-Nithi": ["Tharaka North", "Tharaka South", "Meru South"],
  "Embu": ["Manyatta", "Mbeere North", "Mbeere South", "Runyenjes"],
  "Kitui": ["Kitui West", "Kitui Central", "Kitui Rural", "Kitui South", "Kitui East", "Mwingi North", "Mwingi West", "Mwingi Central"],
  "Machakos": ["Machakos Town", "Mavoko", "Masinga", "Yatta", "Kangundo", "Kathiani", "Matungulu", "Athi River"],
  "Makueni": ["Makueni", "Kaiti", "Kilome", "Kibwezi East", "Kibwezi West", "Nzaui", "Kathonzweni", "Mbooni East", "Mbooni West"],
  "Nyandarua": ["Kinangop", "Kipipiri", "Ol Joro Orok", "Ndaragwa", "Ol Kalou"],
  "Nyeri": ["Nyeri Town", "Mathira East", "Mathira West", "Tetu", "Mukurweni", "Kieni East", "Kieni West", "Othaya"],
  "Kirinyaga": ["Kirinyaga Central", "Kirinyaga East", "Kirinyaga West", "Mwea East", "Mwea West"],
  "Murang'a": ["Kangema", "Kiharu", "Mathioya", "Kigumo", "Kandara", "Maragwa", "Gatanga"],
  "Kiambu": ["Gatundu North", "Gatundu South", "Githunguri", "Juja", "Kabete", "Kiambaa", "Kiambu", "Kikuyu", "Limuru", "Ruiru", "Thika Town", "Lari"],
  "Turkana": ["Turkana East", "Turkana West", "Turkana South", "Loima", "Turkana Central", "Turkana North"],
  "West Pokot": ["West Pokot", "North Pokot", "Central Pokot", "Pokot South"],
  "Samburu": ["Samburu East", "Samburu North", "Samburu West"],
  "Trans Nzoia": ["Cherangany", "Saboti", "Kwanza", "Kiminini", "Endebess"],
  "Uasin Gishu": ["Turbo", "Kesses", "Soy", "Moiben", "Kapseret", "Ainabkoi"],
  "Elgeyo-Marakwet": ["Keiyo North", "Keiyo South", "Marakwet East", "Marakwet West"],
  "Nandi": ["Mosop", "Emgwen", "Chesumei", "Nandi Hills", "Aldai"],
  "Baringo": ["Baringo Central", "Baringo North", "Baringo South", "Eldama Ravine", "Mogotio", "Tiaty"],
  "Laikipia": ["Laikipia East", "Laikipia North", "Laikipia West", "Laikipia Central", "Nyahururu"],
  "Nakuru": ["Naivasha", "Nakuru Town West", "Nakuru Town East", "Kuresoi South", "Kuresoi North", "Molo", "Rongai", "Subukia", "Njoro", "Gilgil", "Bahati"],
  "Narok": ["Narok North", "Narok West", "Narok East", "Narok South", "Transmara East", "Transmara West"],
  "Kajiado": ["Isinya", "Kajiado Central", "Kajiado North", "Loitokitok", "Mashuuru"],
  "Kericho": ["Bureti", "Belgut", "Ainamoi", "Soin/Sigowet", "Kipkelion East", "Kipkelion West"],
  "Bomet": ["Bomet Central", "Bomet East", "Chepalungu", "Sotik", "Konoin"],
  "Kakamega": ["Butere", "Kakamega Central", "Kakamega East", "Kakamega North", "Kakamega South", "Khwisero", "Lugari", "Lukuyani", "Lurambi", "Matete", "Mumias", "Matungu", "Navakholo"],
  "Vihiga": ["Emuhaya", "Hamisi", "Sabatia", "Vihiga", "Luanda"],
  "Bungoma": ["Bumula", "Kabuchai", "Kanduyi", "Kimilili", "Mt Elgon", "Sirisia", "Tongaren", "Webuye East", "Webuye West"],
  "Busia": ["Budalangi", "Butula", "Funyula", "Matayos", "Nambele", "Teso North", "Teso South"],
  "Siaya": ["Siaya/Alego Usonga", "Gem Wagai", "Gem Yala", "Ugenya", "Ugunja", "Bondo", "Rarieda"],
  "Kisumu": ["Kisumu Central", "Kisumu East", "Kisumu West", "Muhoroni", "Nyakach", "Nyando", "Seme"],
  "Homa Bay": ["Homabay Town", "Kabondo", "Karachwonyo", "Kasipul", "Mbita", "Ndhiwa", "Rangwe", "Suba"],
  "Migori": ["Rongo", "Awendo", "Suna East", "Suna West", "Uriri", "Nyatike", "Kuria East", "Kuria West", "Ntimau", "Mabera"],
  "Kisii": ["Kitutu Chache North", "Kitutu Chache", "Nyaribari Masaba", "Nyaribari Chache", "Bomachoge Borabu", "Bomachoge Chache", "Bobasi", "South Mugirango", "Bonchari"],
  "Nyamira": ["Nyamira North", "Nyamira South", "Borabu", "Masaba North", "Manga"],
  "Nairobi": ["Westlands", "Dagoretti North", "Dagoretti South", "Langata", "Kibra", "Roysambu", "Kasarani", "Ruaraka", "Embakasi South", "Embakasi North", "Embakasi Central", "Embakasi East", "Embakasi West", "Makadara", "Kamukunji", "Starehe", "Mathare"]
};

const ETHNIC_GROUPS = [
  "Kikuyu", "Luhya", "Kalenjin", "Luo", "Kamba", "Somali", "Kisii", "Mijikenda",
  "Meru", "Maasai", "Turkana", "Teso", "Embu", "Taita", "Samburu", "Kuria",
  "Borana", "Tharaka", "Mbeere", "Orma", "Suba", "Gabra", "Pokomo", "Rendile",
  "Bajuni", "Kenyan Arabs", "Swahili", "Kenyan Asians", "Burji", "Njemps",
  "Sakuye", "Taveta", "Dorobo", "Walwana", "Nubi", "Aweer", "Dasenach",
  "Makonde", "Wayyu", "Kenyan Europeans", "Konso", "Yaaku", "Ogiek", "Bukusu",
  "Maragoli", "Maragulu", "Munyyola", "Digo", "Chonyi", "Duruma", "Giriama",
  "Rabai", "Kambe", "Jibana", "Kauma", "Ribe", "Dahalo", "Boni", "El Molo",
  "Kipsigis", "Nandi", "Keiyo", "Marakwet", "Tugen", "Kaplel", "Terik", "Sabaot",
  "Cherangany", "Arror", "Endorois", "Sengwer", "Omo", "Watende", "Malakote",
  "Wardei", "Ajuran", "Garre", "Ogaden", "Wata", "Lembus", "Konso", "Galjeel",
  "Sanye", "Murye", "Rendille", "Borama"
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

function Toast({ message, type, onClose }) {
  useEffect(() => {
    const timer = setTimeout(onClose, 4000);
    return () => clearTimeout(timer);
  }, [onClose]);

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
  const [toast, setToast] = useState(null);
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
    subCounty: '',
    ethnicGroup: '',
    gender: ''
  });

  const [showPassword, setShowPassword] = useState(false);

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
        setToast('Account created successfully! You can now sign in.');
        setForm({
          email: form.email,
          password: '',
          firstName: '',
          surname: '',
          idNo: '',
          phone: '',
          county: '',
          subCounty: '',
          ethnicGroup: '',
          gender: ''
        });
        setTimeout(() => setView('login'), 2500);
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

  const iconStyle = (hasError = false) => ({
    position: 'absolute',
    left: 14,
    top: hasError ? '35%' : '50%',
    transform: 'translateY(-50%)',
    color: hasError ? C.danger : C.gray,
    fontSize: 14,
    pointerEvents: 'none',
  });

  const inputWithIconStyle = (hasIcon = true, hasError = false) => ({
    ...inputStyle,
    paddingLeft: hasIcon ? 40 : 16,
    borderColor: hasError ? C.danger : C.grayLight,
    marginBottom: hasError ? 4 : 14,
  });

  return (
    <>
      {toast && <Toast message={toast} type="success" onClose={() => setToast(null)} />}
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
                <div style={iconInputStyle}>
                  <FaUser style={iconStyle()} />
                  <input
                    style={inputWithIconStyle()}
                    placeholder="First Name *"
                    value={form.firstName}
                    onChange={e => setForm({ ...form, firstName: e.target.value })}
                    required
                  />
                </div>
                <div style={iconInputStyle}>
                  <FaUser style={iconStyle()} />
                  <input
                    style={inputWithIconStyle()}
                    placeholder="Surname *"
                    value={form.surname}
                    onChange={e => setForm({ ...form, surname: e.target.value })}
                    required
                  />
                </div>
                <div style={iconInputStyle}>
                  <FaIdCard style={iconStyle()} />
                  <input
                    style={inputWithIconStyle()}
                    placeholder="National ID / Passport No."
                    value={form.idNo}
                    onChange={e => setForm({ ...form, idNo: e.target.value })}
                  />
                </div>
                <div style={iconInputStyle}>
                  <FaPhone style={iconStyle()} />
                  <input
                    style={inputWithIconStyle()}
                    type="tel"
                    placeholder="Phone Number (+254 7XX XXX XXX)"
                    value={form.phone}
                    onChange={e => setForm({ ...form, phone: e.target.value })}
                  />
                </div>
                <div style={iconInputStyle}>
                  <FaMapMarkerAlt style={iconStyle()} />
                  <select
                    style={inputWithIconStyle()}
                    value={form.county}
                    onChange={e => setForm({ ...form, county: e.target.value, subCounty: '' })}
                  >
                    <option value="">Select County</option>
                    {COUNTIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div style={iconInputStyle}>
                  <FaMapMarkerAlt style={iconStyle()} />
                  <select
                    style={inputWithIconStyle()}
                    value={form.subCounty}
                    onChange={e => setForm({ ...form, subCounty: e.target.value })}
                    disabled={!form.county}
                  >
                    <option value="">Select Sub-County</option>
                    {form.county && SUBCOUNTIES[form.county]?.map(sc => <option key={sc} value={sc}>{sc}</option>)}
                  </select>
                </div>
                <div style={iconInputStyle}>
                  <FaUser style={iconStyle()} />
                  <select
                    style={inputWithIconStyle()}
                    value={form.ethnicGroup}
                    onChange={e => setForm({ ...form, ethnicGroup: e.target.value })}
                  >
                    <option value="">Select Ethnic Group</option>
                    {ETHNIC_GROUPS.map(eg => <option key={eg} value={eg}>{eg}</option>)}
                  </select>
                </div>
                <div style={iconInputStyle}>
                  <FaGenderless style={iconStyle()} />
                  <select
                    style={inputWithIconStyle()}
                    value={form.gender}
                    onChange={e => setForm({ ...form, gender: e.target.value })}
                  >
                    <option value="">Select Gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                </div>
              </>
            )}

            <div style={{ marginBottom: emailValid === false ? 4 : 14 }}>
              <div style={iconInputStyle}>
                <FaEnvelope style={iconStyle(emailValid === false)} />
                <input
                  style={inputWithIconStyle(true, emailValid === false)}
                  type="email"
                  placeholder="Email Address *"
                  value={form.email}
                  onChange={handleEmailChange}
                  onFocus={() => setEmailFocused(true)}
                  onBlur={handleEmailBlur}
                  required
                />
              </div>
              {emailValid === false && (
                <div style={{ color: C.danger, fontSize: 11, marginBottom: 10, marginLeft: 40 }}>
                  Please enter a valid email address
                </div>
              )}
            </div>

            <div style={{ position: 'relative' }}>
              <div style={iconInputStyle}>
                <FaLock style={iconStyle()} />
                <input
                  style={{ ...inputWithIconStyle(), paddingRight: 45 }}
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Password *"
                  value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })}
                  required
                />
              </div>
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: 'absolute',
                  right: 14,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: C.gray,
                  padding: 4,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                {showPassword ? <MdVisibilityOff size={18} /> : <MdVisibility size={18} />}
              </button>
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
            <p style={{ marginBottom: 4 }}>© 2026 Digital Health Agency, Kenya</p>
            <p>Applications are free of charge</p>
          </div>
        </div>
      </div>
    </>
  );
}
