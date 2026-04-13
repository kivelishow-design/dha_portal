import { useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { FaFileAlt, FaDownload, FaUser, FaSignOutAlt, FaBriefcase, FaCalendar, FaCheckCircle, FaClock } from 'react-icons/fa';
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
  warn: "#dd6b20",
  warnLight: "#fffaf0",
};

const API_URL = '/api';

const COUNTIES = [
  "Mombasa", "Kwale", "Kilifi", "Tana River", "Lamu", "Taita-Taveta",
  "Garissa", "Wajir", "Mandera", "Marsabit", "Isiolo", "Meru",
  "Tharaka-Nithi", "Embu", "Kitui", "Machakos", "Makueni", "Nyandarua",
  "Nyeri", "Kirinyaga", "Murang'a", "Kiambu", "Turkana", "West Pokot",
  "Samburu", "Trans Nzoia", "Uasin Gishu", "Elgeyo-Marakwet", "Nandi",
  "Baringo", "Laikipia", "Nakuru", "Narok", "Kajiado", "Kericho",
  "Bomet", "Kakamega", "Vihiga", "Bungoma", "Busia", "Siaya",
  "Kisumu", "Homa Bay", "Migori", "Kisii", "Nyamira", "Nairobi",
];

export default function Dashboard({ onBrowseJobs }) {
  const { user, logout } = useAuth();
  const [applications, setApplications] = useState([]);
  const [editingApp, setEditingApp] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/applications`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setApplications(data);
      }
    } catch (err) {
      console.error('Failed to fetch applications:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (appId, formData) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/applications/${appId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ formData })
      });
      if (res.ok) {
        fetchApplications();
        setEditingApp(null);
      }
    } catch (err) {
      console.error('Failed to update application:', err);
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: C.offWhite }}>
      <header style={{
        background: C.navy,
        padding: '1rem 2rem',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderBottom: '3px solid #00AADF'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <img src={dhaLogo} alt="DHA" style={{ height: 45, objectFit: 'contain' }} />
          <div style={{ borderLeft: '1px solid rgba(255,255,255,0.2)', paddingLeft: 12 }}>
            <div style={{ color: '#fff', fontWeight: 600, fontSize: 15 }}>Digital Health Agency</div>
            <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: 11 }}>Career Portal</div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: 14 }}>{user?.email}</span>
          <button
            onClick={onBrowseJobs}
            style={{
              background: C.cyan,
              color: '#fff',
              border: 'none',
              padding: '8px 16px',
              borderRadius: 6,
              cursor: 'pointer',
              fontSize: 13,
              fontWeight: 500,
              fontFamily: "'Outfit', sans-serif"
            }}
          >
            Browse Jobs
          </button>
          <button
            onClick={logout}
            style={{
              background: 'transparent',
              color: C.cyan,
              border: `1px solid ${C.cyan}`,
              padding: '8px 16px',
              borderRadius: 6,
              cursor: 'pointer',
              fontSize: 13,
              fontFamily: "'Outfit', sans-serif"
            }}
          >
            Logout
          </button>
        </div>
      </header>

      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <div>
            <h1 style={{ fontSize: 28, fontWeight: 700, color: C.navy, marginBottom: 4 }}>
              Welcome, {user?.firstName}!
            </h1>
            <p style={{ color: C.gray }}>Manage your job applications</p>
          </div>
          <div style={{ display: 'flex', gap: 12 }}>
            <div style={{
              background: '#fff',
              padding: '1rem 1.5rem',
              borderRadius: 12,
              border: `1px solid ${C.grayLight}`,
              textAlign: 'center'
            }}>
              <div style={{ fontSize: 24, fontWeight: 700, color: C.cyan }}>{applications.length}</div>
              <div style={{ fontSize: 12, color: C.gray }}>Total Applications</div>
            </div>
            <div style={{
              background: '#fff',
              padding: '1rem 1.5rem',
              borderRadius: 12,
              border: `1px solid ${C.grayLight}`,
              textAlign: 'center'
            }}>
              <div style={{ fontSize: 24, fontWeight: 700, color: C.success }}>{applications.filter(a => a.status === 'submitted').length}</div>
              <div style={{ fontSize: 12, color: C.gray }}>Submitted</div>
            </div>
          </div>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: C.gray }}>
            Loading your applications...
          </div>
        ) : applications.length === 0 ? (
          <div style={{ background: '#fff', borderRadius: 16, padding: '3rem', textAlign: 'center', border: `1px solid ${C.grayLight}` }}>
            <img src={dhaLogo} alt="DHA" style={{ height: 60, objectFit: 'contain', opacity: 0.3, marginBottom: 16 }} />
            <h3 style={{ fontSize: 18, fontWeight: 600, color: C.navy, marginBottom: 8 }}>No Applications Yet</h3>
            <p style={{ color: C.gray, marginBottom: 16 }}>Start applying for jobs to track your applications here.</p>
            <button
              onClick={onBrowseJobs}
              style={{
                background: C.cyan,
                color: '#fff',
                border: 'none',
                padding: '12px 24px',
                borderRadius: 8,
                cursor: 'pointer',
                fontSize: 14,
                fontWeight: 600,
                fontFamily: "'Outfit', sans-serif"
              }}
            >
              Browse Job Openings
            </button>
          </div>
        ) : (
          <div style={{ display: 'grid', gap: 16 }}>
            {applications.map(app => (
              <ApplicationCard
                key={app.id}
                app={app}
                onEdit={() => setEditingApp(app)}
                onSave={handleUpdate}
                isEditing={editingApp?.id === app.id}
                onCancel={() => setEditingApp(null)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function ApplicationCard({ app, onEdit, onSave, isEditing, onCancel }) {
  const [formData, setFormData] = useState(app.formData || {});
  const education = formData.educationBackground || [];
  const experience = formData.workExperience || [];

  return (
    <div style={{ background: '#fff', borderRadius: 16, border: `1px solid ${C.grayLight}`, overflow: 'hidden' }}>
      <div style={{ background: C.navy, padding: '1rem 1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <span style={{
              background: C.cyan,
              color: '#fff',
              fontSize: 10,
              fontWeight: 700,
              padding: '2px 8px',
              borderRadius: 10,
              letterSpacing: '0.5px'
            }}>
              APPLICATION
            </span>
            <span style={{
              background: app.status === 'submitted' ? C.success : C.gray,
              color: '#fff',
              fontSize: 10,
              fontWeight: 600,
              padding: '2px 8px',
              borderRadius: 10,
              textTransform: 'uppercase'
            }}>
              {app.status}
            </span>
          </div>
          <h3 style={{ color: '#fff', fontSize: 16, fontWeight: 600 }}>{app.jobTitle}</h3>
          <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: 12 }}>Ref: {app.jobRef}</p>
        </div>
        <div style={{ textAlign: 'right' }}>
          <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: 11 }}>Submitted on</p>
          <p style={{ color: '#fff', fontSize: 13 }}>{new Date(app.submittedAt).toLocaleDateString()}</p>
        </div>
      </div>

      <div style={{ padding: '1.5rem' }}>
        {isEditing ? (
          <EditForm
            formData={formData}
            onChange={setFormData}
            onSave={() => onSave(app.id, formData)}
            onCancel={onCancel}
          />
        ) : (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 16 }}>
              <InfoField label="Full Name" value={`${formData.firstName || ''} ${formData.surname || ''}`.trim() || '-'} />
              <InfoField label="Email" value={formData.email || '-'} />
              <InfoField label="Phone" value={formData.phone || '-'} />
              <InfoField label="County" value={formData.homeCounty || '-'} />
              <InfoField label="ID Number" value={formData.idNo || '-'} />
              <InfoField label="Age" value={formData.age || '-'} />
              <InfoField label="Gender" value={formData.gender || '-'} />
              <InfoField label="Application ID" value={app.id ? app.id.slice(0, 8) + '...' : '-'} mono />
            </div>

            {education.length > 0 && (
              <div style={{ marginBottom: 16 }}>
                <h4 style={{ fontSize: 13, fontWeight: 700, color: C.navy, marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Education
                </h4>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: 8 }}>
                  {education.map((edu, idx) => (
                    <div key={idx} style={{ background: C.grayUltra, padding: '8px 12px', borderRadius: 8 }}>
                      <div style={{ fontSize: 12, fontWeight: 600, color: C.navy }}>{edu.level || '-'}</div>
                      <div style={{ fontSize: 11, color: C.gray }}>{edu.fieldOfStudy || ''} {edu.institution ? `- ${edu.institution}` : ''}</div>
                      <div style={{ fontSize: 11, color: C.gray }}>{edu.year || ''}</div>
                      {edu.certificateFile && <div style={{ fontSize: 10, color: C.success, marginTop: 4 }}>✓ Certificate attached</div>}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {experience.length > 0 && (
              <div style={{ marginBottom: 16 }}>
                <h4 style={{ fontSize: 13, fontWeight: 700, color: C.navy, marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Work Experience
                </h4>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 10 }}>
                  {experience.map((exp, idx) => (
                    <div key={idx} style={{ background: C.grayUltra, padding: '10px 14px', borderRadius: 8 }}>
                      <div style={{ fontSize: 13, fontWeight: 600, color: C.navy, marginBottom: 4 }}>{exp.organisation || '-'}</div>
                      <div style={{ fontSize: 12, color: C.cyan, fontWeight: 500 }}>{exp.position || '-'}</div>
                      <div style={{ fontSize: 11, color: C.gray, marginTop: 4 }}>{exp.yearsFrom || '-'} {exp.yearsTo ? `- ${exp.yearsTo}` : ''}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: `1px solid ${C.grayUltra}`, display: 'flex', justifyContent: 'flex-end' }}>
              <button
                onClick={onEdit}
                style={{
                  background: 'transparent',
                  color: C.cyan,
                  border: `1px solid ${C.cyan}`,
                  padding: '8px 16px',
                  borderRadius: 6,
                  cursor: 'pointer',
                  fontSize: 13,
                  fontFamily: "'Outfit', sans-serif"
                }}
              >
                Edit Application
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function InfoField({ label, value, mono }) {
  return (
    <div>
      <div style={{ fontSize: 11, fontWeight: 600, color: C.gray, textTransform: 'uppercase', marginBottom: 4 }}>{label}</div>
      <div style={{ fontSize: 13, color: C.navy, fontFamily: mono ? 'monospace' : 'inherit', wordBreak: 'break-word' }}>{value}</div>
    </div>
  );
}

function EditForm({ formData, onChange, onSave, onCancel }) {
  const inputStyle = {
    width: '100%',
    padding: '10px 14px',
    border: `1.5px solid ${C.grayLight}`,
    borderRadius: 8,
    fontSize: 14,
    fontFamily: "'Outfit', sans-serif",
    outline: 'none',
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
      <div>
        <label style={{ fontSize: 11, fontWeight: 600, color: C.gray, display: 'block', marginBottom: 4 }}>First Name</label>
        <input
          style={inputStyle}
          placeholder="First Name"
          value={formData.firstName || ''}
          onChange={e => onChange({ ...formData, firstName: e.target.value })}
        />
      </div>
      <div>
        <label style={{ fontSize: 11, fontWeight: 600, color: C.gray, display: 'block', marginBottom: 4 }}>Surname</label>
        <input
          style={inputStyle}
          placeholder="Surname"
          value={formData.surname || ''}
          onChange={e => onChange({ ...formData, surname: e.target.value })}
        />
      </div>
      <div>
        <label style={{ fontSize: 11, fontWeight: 600, color: C.gray, display: 'block', marginBottom: 4 }}>Email</label>
        <input
          style={inputStyle}
          placeholder="Email"
          value={formData.email || ''}
          onChange={e => onChange({ ...formData, email: e.target.value })}
        />
      </div>
      <div>
        <label style={{ fontSize: 11, fontWeight: 600, color: C.gray, display: 'block', marginBottom: 4 }}>Phone</label>
        <input
          style={inputStyle}
          placeholder="Phone"
          value={formData.phone || ''}
          onChange={e => onChange({ ...formData, phone: e.target.value })}
        />
      </div>
      <div>
        <label style={{ fontSize: 11, fontWeight: 600, color: C.gray, display: 'block', marginBottom: 4 }}>ID Number</label>
        <input
          style={inputStyle}
          placeholder="ID Number"
          value={formData.idNo || ''}
          onChange={e => onChange({ ...formData, idNo: e.target.value })}
        />
      </div>
      <div>
        <label style={{ fontSize: 11, fontWeight: 600, color: C.gray, display: 'block', marginBottom: 4 }}>County</label>
        <select
          style={inputStyle}
          value={formData.homeCounty || ''}
          onChange={e => onChange({ ...formData, homeCounty: e.target.value })}
        >
          <option value="">Select County</option>
          {COUNTIES.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      <div style={{ gridColumn: '1 / -1', display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 8 }}>
        <button
          onClick={onCancel}
          style={{
            background: 'transparent',
            color: C.gray,
            border: `1px solid ${C.grayLight}`,
            padding: '10px 20px',
            borderRadius: 6,
            cursor: 'pointer',
            fontSize: 13,
            fontFamily: "'Outfit', sans-serif"
          }}
        >
          Cancel
        </button>
        <button
          onClick={onSave}
          style={{
            background: C.cyan,
            color: '#fff',
            border: 'none',
            padding: '10px 20px',
            borderRadius: 6,
            cursor: 'pointer',
            fontSize: 13,
            fontWeight: 600,
            fontFamily: "'Outfit', sans-serif"
          }}
        >
          Save Changes
        </button>
      </div>
    </div>
  );
}
