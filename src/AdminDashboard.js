import { useState, useEffect } from 'react';
import { FaDownload, FaCheck, FaTimes, FaUser, FaBriefcase, FaFilter, FaFileExcel, FaSearch, FaEye, FaEdit, FaTrash } from 'react-icons/fa';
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
  warning: "#dd6b20",
  warningLight: "#fffaf0",
};

const API_URL = '/api';

export default function AdminDashboard() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedApp, setSelectedApp] = useState(null);
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterJob, setFilterJob] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        window.location.href = '/login';
        return;
      }

      const res = await fetch(`${API_URL}/admin/all-applications`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (!res.ok) {
        if (res.status === 401 || res.status === 403) {
          window.location.href = '/login';
          return;
        }
        throw new Error('Failed to fetch applications');
      }

      const data = await res.json();
      setApplications(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (appId, field, status) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/admin/applications/${appId}/${field}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status })
      });

      if (res.ok) {
        fetchApplications();
        if (selectedApp && selectedApp.id === appId) {
          setSelectedApp(prev => ({ ...prev, [field === 'longlist' ? 'longlistStatus' : 'shortlistStatus']: status }));
        }
      }
    } catch (err) {
      console.error('Update error:', err);
    }
  };

  const downloadCSV = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/admin/applications/csv`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.ok) {
        const blob = await res.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `dha_applications_${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      }
    } catch (err) {
      console.error('CSV download error:', err);
    }
  };

  const downloadAttachments = async (appId) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/admin/applications/${appId}/download`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.ok) {
        const blob = await res.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `application_${appId}_attachments.zip`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      } else {
        const data = await res.json();
        alert(data.message || 'No attachments found');
      }
    } catch (err) {
      console.error('Download error:', err);
    }
  };

  const filteredApps = applications.filter(app => {
    const formData = app.formData || {};
    const matchesStatus = filterStatus === 'all' || 
      (filterStatus === 'longlisted' && app.longlistStatus === 'longlisted') ||
      (filterStatus === 'not_longlisted' && app.longlistStatus === 'not_longlisted') ||
      (filterStatus === 'pending_longlist' && app.longlistStatus === 'pending') ||
      (filterStatus === 'shortlisted' && app.shortlistStatus === 'shortlisted') ||
      (filterStatus === 'not_shortlisted' && app.shortlistStatus === 'not_shortlisted') ||
      (filterStatus === 'pending_shortlist' && app.shortlistStatus === 'pending');
    const matchesJob = filterJob === 'all' || app.jobRef === filterJob;
    const matchesSearch = !searchQuery || 
      (formData.firstName || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (formData.surname || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (formData.idNo || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (formData.email || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (app.referenceNumber || '').toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesJob && matchesSearch;
  });

  const uniqueJobs = [...new Set(applications.map(app => app.jobRef))];

  const stats = {
    total: applications.length,
    longlisted: applications.filter(a => a.longlistStatus === 'longlisted').length,
    shortlisted: applications.filter(a => a.shortlistStatus === 'shortlisted').length,
    pending: applications.filter(a => a.longlistStatus === 'pending').length,
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    window.location.href = '/';
  };

  const getStatusBadge = (status, type) => {
    const colors = {
      pending: { bg: C.grayUltra, color: C.gray, border: C.grayLight },
      longlisted: { bg: C.successLight, color: C.success, border: C.success },
      not_longlisted: { bg: C.dangerLight, color: C.danger, border: C.danger },
      shortlisted: { bg: C.successLight, color: C.success, border: C.success },
      not_shortlisted: { bg: C.dangerLight, color: C.danger, border: C.danger },
    };
    const labels = {
      pending: 'Pending',
      longlisted: 'Longlisted',
      not_longlisted: 'Not Longlisted',
      shortlisted: 'Shortlisted',
      not_shortlisted: 'Not Shortlisted',
    };
    const key = status || 'pending';
    return (
      <span style={{
        background: colors[key]?.bg || C.grayUltra,
        color: colors[key]?.color || C.gray,
        border: `1px solid ${colors[key]?.border || C.grayLight}`,
        padding: '4px 10px',
        borderRadius: 12,
        fontSize: 11,
        fontWeight: 600,
        display: 'inline-flex',
        alignItems: 'center',
        gap: 4,
      }}>
        {status === 'longlisted' && '✓ '}
        {status === 'not_longlisted' && '✕ '}
        {status === 'shortlisted' && '✓ '}
        {status === 'not_shortlisted' && '✕ '}
        {labels[key]}
      </span>
    );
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
            <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: 11 }}>HR Admin Portal</div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <button
            onClick={downloadCSV}
            style={{
              background: C.success,
              color: '#fff',
              border: 'none',
              padding: '8px 16px',
              borderRadius: 6,
              cursor: 'pointer',
              fontSize: 13,
              fontWeight: 500,
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <FaFileExcel /> Export CSV
          </button>
          <button
            onClick={handleLogout}
            style={{
              background: 'transparent',
              color: C.cyan,
              border: `1px solid ${C.cyan}`,
              padding: '8px 16px',
              borderRadius: 6,
              cursor: 'pointer',
              fontSize: 13,
            }}
          >
            Logout
          </button>
        </div>
      </header>

      <div style={{ maxWidth: 1600, margin: '0 auto', padding: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <h1 style={{ fontSize: 28, fontWeight: 700, color: C.navy, marginBottom: 4 }}>
            Application Management
          </h1>
          <div style={{ display: 'flex', gap: 12 }}>
            <div style={{ background: '#fff', padding: '1rem 1.5rem', borderRadius: 12, border: `1px solid ${C.grayLight}`, textAlign: 'center' }}>
              <div style={{ fontSize: 24, fontWeight: 700, color: C.navy }}>{stats.total}</div>
              <div style={{ fontSize: 12, color: C.gray }}>Total</div>
            </div>
            <div style={{ background: '#fff', padding: '1rem 1.5rem', borderRadius: 12, border: `1px solid ${C.grayLight}`, textAlign: 'center' }}>
              <div style={{ fontSize: 24, fontWeight: 700, color: C.success }}>{stats.longlisted}</div>
              <div style={{ fontSize: 12, color: C.gray }}>Longlisted</div>
            </div>
            <div style={{ background: '#fff', padding: '1rem 1.5rem', borderRadius: 12, border: `1px solid ${C.grayLight}`, textAlign: 'center' }}>
              <div style={{ fontSize: 24, fontWeight: 700, color: C.cyan }}>{stats.shortlisted}</div>
              <div style={{ fontSize: 12, color: C.gray }}>Shortlisted</div>
            </div>
            <div style={{ background: '#fff', padding: '1rem 1.5rem', borderRadius: 12, border: `1px solid ${C.grayLight}`, textAlign: 'center' }}>
              <div style={{ fontSize: 24, fontWeight: 700, color: C.gray }}>{stats.pending}</div>
              <div style={{ fontSize: 12, color: C.gray }}>Pending</div>
            </div>
          </div>
        </div>

        <div style={{ background: '#fff', borderRadius: 16, padding: '1.5rem', marginBottom: '1.5rem', border: `1px solid ${C.grayLight}` }}>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
            <div style={{ position: 'relative', flex: 1, minWidth: 250 }}>
              <FaSearch style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: C.gray }} />
              <input
                type="text"
                placeholder="Search by name, ID number, email, or reference..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 14px 10px 40px',
                  border: `1.5px solid ${C.grayLight}`,
                  borderRadius: 8,
                  fontSize: 14,
                  outline: 'none',
                }}
              />
            </div>
            <select
              value={filterJob}
              onChange={e => setFilterJob(e.target.value)}
              style={{
                padding: '10px 14px',
                border: `1.5px solid ${C.grayLight}`,
                borderRadius: 8,
                fontSize: 14,
                background: '#fff',
                minWidth: 200,
              }}
            >
              <option value="all">All Jobs</option>
              {uniqueJobs.map(job => (
                <option key={job} value={job}>{job}</option>
              ))}
            </select>
            <select
              value={filterStatus}
              onChange={e => setFilterStatus(e.target.value)}
              style={{
                padding: '10px 14px',
                border: `1.5px solid ${C.grayLight}`,
                borderRadius: 8,
                fontSize: 14,
                background: '#fff',
                minWidth: 180,
              }}
            >
              <option value="all">All Status</option>
              <option value="pending_longlist">Pending Longlist</option>
              <option value="longlisted">Longlisted</option>
              <option value="not_longlisted">Not Longlisted</option>
              <option value="pending_shortlist">Pending Shortlist</option>
              <option value="shortlisted">Shortlisted</option>
              <option value="not_shortlisted">Not Shortlisted</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: C.gray }}>
            Loading applications...
          </div>
        ) : error ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: C.danger }}>
            {error}
          </div>
        ) : filteredApps.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: C.gray }}>
            No applications found
          </div>
        ) : (
          <div style={{ background: '#fff', borderRadius: 16, border: `1px solid ${C.grayLight}`, overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: C.navy }}>
                  <th style={{ padding: '14px 16px', textAlign: 'left', color: 'rgba(255,255,255,0.7)', fontSize: 12, fontWeight: 600 }}>Ref Number</th>
                  <th style={{ padding: '14px 16px', textAlign: 'left', color: 'rgba(255,255,255,0.7)', fontSize: 12, fontWeight: 600 }}>Name</th>
                  <th style={{ padding: '14px 16px', textAlign: 'left', color: 'rgba(255,255,255,0.7)', fontSize: 12, fontWeight: 600 }}>Job</th>
                  <th style={{ padding: '14px 16px', textAlign: 'left', color: 'rgba(255,255,255,0.7)', fontSize: 12, fontWeight: 600 }}>Submitted</th>
                  <th style={{ padding: '14px 16px', textAlign: 'left', color: 'rgba(255,255,255,0.7)', fontSize: 12, fontWeight: 600 }}>Longlist</th>
                  <th style={{ padding: '14px 16px', textAlign: 'left', color: 'rgba(255,255,255,0.7)', fontSize: 12, fontWeight: 600 }}>Shortlist</th>
                  <th style={{ padding: '14px 16px', textAlign: 'center', color: 'rgba(255,255,255,0.7)', fontSize: 12, fontWeight: 600 }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredApps.map(app => {
                  const formData = app.formData || {};
                  return (
                    <tr key={app.id} style={{ borderBottom: `1px solid ${C.grayLight}` }}>
                      <td style={{ padding: '14px 16px' }}>
                        <span style={{ fontFamily: 'monospace', fontSize: 13, fontWeight: 600, color: C.cyan }}>
                          {app.referenceNumber}
                        </span>
                      </td>
                      <td style={{ padding: '14px 16px' }}>
                        <div style={{ fontWeight: 600, color: C.navy }}>
                          {formData.firstName} {formData.surname}
                        </div>
                        <div style={{ fontSize: 12, color: C.gray }}>{formData.idNo}</div>
                      </td>
                      <td style={{ padding: '14px 16px' }}>
                        <div style={{ fontSize: 13, fontWeight: 500, color: C.navy }}>{app.jobTitle}</div>
                        <div style={{ fontSize: 11, color: C.gray }}>{app.jobRef}</div>
                      </td>
                      <td style={{ padding: '14px 16px', fontSize: 13, color: C.gray }}>
                        {app.submittedAt ? new Date(app.submittedAt).toLocaleDateString() : '-'}
                      </td>
                      <td style={{ padding: '14px 16px' }}>
                        <select
                          value={app.longlistStatus || 'pending'}
                          onChange={e => updateStatus(app.id, 'longlist', e.target.value)}
                          style={{
                            padding: '6px 10px',
                            borderRadius: 6,
                            fontSize: 12,
                            border: `1px solid ${app.longlistStatus === 'longlisted' ? C.success : app.longlistStatus === 'not_longlisted' ? C.danger : C.grayLight}`,
                            background: app.longlistStatus === 'longlisted' ? C.successLight : app.longlistStatus === 'not_longlisted' ? C.dangerLight : '#fff',
                            cursor: 'pointer',
                          }}
                        >
                          <option value="pending">Pending</option>
                          <option value="longlisted">Longlist</option>
                          <option value="not_longlisted">Not Longlist</option>
                        </select>
                      </td>
                      <td style={{ padding: '14px 16px' }}>
                        <select
                          value={app.shortlistStatus || 'pending'}
                          onChange={e => updateStatus(app.id, 'shortlist', e.target.value)}
                          style={{
                            padding: '6px 10px',
                            borderRadius: 6,
                            fontSize: 12,
                            border: `1px solid ${app.shortlistStatus === 'shortlisted' ? C.success : app.shortlistStatus === 'not_shortlisted' ? C.danger : C.grayLight}`,
                            background: app.shortlistStatus === 'shortlisted' ? C.successLight : app.shortlistStatus === 'not_shortlisted' ? C.dangerLight : '#fff',
                            cursor: 'pointer',
                          }}
                        >
                          <option value="pending">Pending</option>
                          <option value="shortlisted">Shortlist</option>
                          <option value="not_shortlisted">Not Shortlist</option>
                        </select>
                      </td>
                      <td style={{ padding: '14px 16px', textAlign: 'center' }}>
                        <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
                          <button
                            onClick={() => setSelectedApp(app)}
                            style={{
                              background: C.cyanLight,
                              color: C.cyan,
                              border: 'none',
                              padding: '8px 12px',
                              borderRadius: 6,
                              cursor: 'pointer',
                              fontSize: 12,
                            }}
                            title="View Details"
                          >
                            <FaEye />
                          </button>
                          <button
                            onClick={() => downloadAttachments(app.id)}
                            style={{
                              background: C.grayUltra,
                              color: C.gray,
                              border: 'none',
                              padding: '8px 12px',
                              borderRadius: 6,
                              cursor: 'pointer',
                              fontSize: 12,
                            }}
                            title="Download Attachments"
                          >
                            <FaDownload />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedApp && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '2rem',
        }}>
          <div style={{
            background: '#fff',
            borderRadius: 16,
            padding: '2rem',
            width: '100%',
            maxWidth: 900,
            maxHeight: '90vh',
            overflow: 'auto',
            boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <div>
                <h2 style={{ fontSize: 22, fontWeight: 700, color: C.navy, marginBottom: 4 }}>
                  Application Details
                </h2>
                <p style={{ fontFamily: 'monospace', color: C.cyan, fontWeight: 600 }}>
                  {selectedApp.referenceNumber}
                </p>
              </div>
              <button
                onClick={() => setSelectedApp(null)}
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: 24,
                  cursor: 'pointer',
                  color: C.gray,
                }}
              >
                ×
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 24, marginBottom: '1.5rem' }}>
              <div style={{ background: C.grayUltra, padding: '1rem', borderRadius: 12 }}>
                <div style={{ fontSize: 11, color: C.gray, fontWeight: 600, marginBottom: 4 }}>Job</div>
                <div style={{ fontWeight: 600, color: C.navy }}>{selectedApp.jobTitle}</div>
                <div style={{ fontSize: 12, color: C.gray }}>{selectedApp.jobRef}</div>
              </div>
              <div style={{ background: C.grayUltra, padding: '1rem', borderRadius: 12 }}>
                <div style={{ fontSize: 11, color: C.gray, fontWeight: 600, marginBottom: 4 }}>Longlist Status</div>
                {getStatusBadge(selectedApp.longlistStatus, 'longlist')}
              </div>
              <div style={{ background: C.grayUltra, padding: '1rem', borderRadius: 12 }}>
                <div style={{ fontSize: 11, color: C.gray, fontWeight: 600, marginBottom: 4 }}>Shortlist Status</div>
                {getStatusBadge(selectedApp.shortlistStatus, 'shortlist')}
              </div>
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
              <h3 style={{ fontSize: 14, fontWeight: 700, color: C.navy, marginBottom: 12, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Personal Information
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
                <div><div style={{ fontSize: 11, color: C.gray }}>First Name</div><div style={{ fontWeight: 500 }}>{selectedApp.formData.firstName}</div></div>
                <div><div style={{ fontSize: 11, color: C.gray }}>Other Name</div><div style={{ fontWeight: 500 }}>{selectedApp.formData.otherName || '-'}</div></div>
                <div><div style={{ fontSize: 11, color: C.gray }}>Surname</div><div style={{ fontWeight: 500 }}>{selectedApp.formData.surname}</div></div>
                <div><div style={{ fontSize: 11, color: C.gray }}>ID Number</div><div style={{ fontWeight: 500 }}>{selectedApp.formData.idNo}</div></div>
                <div><div style={{ fontSize: 11, color: C.gray }}>Email</div><div style={{ fontWeight: 500 }}>{selectedApp.formData.email}</div></div>
                <div><div style={{ fontSize: 11, color: C.gray }}>Phone</div><div style={{ fontWeight: 500 }}>{selectedApp.formData.phone}</div></div>
                <div><div style={{ fontSize: 11, color: C.gray }}>Age</div><div style={{ fontWeight: 500 }}>{selectedApp.formData.age}</div></div>
                <div><div style={{ fontSize: 11, color: C.gray }}>Gender</div><div style={{ fontWeight: 500 }}>{selectedApp.formData.gender}</div></div>
                <div><div style={{ fontSize: 11, color: C.gray }}>Ethnic Group</div><div style={{ fontWeight: 500 }}>{selectedApp.formData.ethnicGroup}</div></div>
                <div><div style={{ fontSize: 11, color: C.gray }}>County</div><div style={{ fontWeight: 500 }}>{selectedApp.formData.homeCounty}</div></div>
                <div><div style={{ fontSize: 11, color: C.gray }}>Sub-County</div><div style={{ fontWeight: 500 }}>{selectedApp.formData.subCounty}</div></div>
                <div><div style={{ fontSize: 11, color: C.gray }}>Disability</div><div style={{ fontWeight: 500 }}>{selectedApp.formData.disabilityStatus}</div></div>
              </div>
            </div>

            {selectedApp.formData.educationBackground && selectedApp.formData.educationBackground.length > 0 && (
              <div style={{ marginBottom: '1.5rem' }}>
                <h3 style={{ fontSize: 14, fontWeight: 700, color: C.navy, marginBottom: 12, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Education
                </h3>
                <div style={{ display: 'grid', gap: 12 }}>
                  {selectedApp.formData.educationBackground.map((edu, idx) => (
                    <div key={idx} style={{ background: C.grayUltra, padding: '1rem', borderRadius: 8 }}>
                      <div style={{ fontWeight: 600, color: C.navy }}>{edu.level}</div>
                      <div style={{ fontSize: 13, color: C.gray }}>{edu.fieldOfStudy} - {edu.institution} ({edu.year})</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {selectedApp.formData.workExperience && selectedApp.formData.workExperience.length > 0 && (
              <div style={{ marginBottom: '1.5rem' }}>
                <h3 style={{ fontSize: 14, fontWeight: 700, color: C.navy, marginBottom: 12, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Work Experience
                </h3>
                <div style={{ display: 'grid', gap: 12 }}>
                  {selectedApp.formData.workExperience.map((exp, idx) => (
                    <div key={idx} style={{ background: C.grayUltra, padding: '1rem', borderRadius: 8 }}>
                      <div style={{ fontWeight: 600, color: C.navy }}>{exp.position}</div>
                      <div style={{ fontSize: 13, color: C.gray }}>{exp.organisation} ({exp.yearsFrom} - {exp.yearsTo})</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: `1px solid ${C.grayLight}` }}>
              <button
                onClick={() => setSelectedApp(null)}
                style={{
                  background: 'transparent',
                  color: C.gray,
                  border: `1px solid ${C.grayLight}`,
                  padding: '10px 20px',
                  borderRadius: 8,
                  cursor: 'pointer',
                  fontSize: 14,
                }}
              >
                Close
              </button>
              <button
                onClick={() => downloadAttachments(selectedApp.id)}
                style={{
                  background: C.cyan,
                  color: '#fff',
                  border: 'none',
                  padding: '10px 20px',
                  borderRadius: 8,
                  cursor: 'pointer',
                  fontSize: 14,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <FaDownload /> Download Attachments
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
