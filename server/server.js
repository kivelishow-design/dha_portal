const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const crypto = require('crypto');
const nodemailer = require('nodemailer');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const app = express();
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json({ limit: '50mb' }));

const JWT_SECRET = process.env.JWT_SECRET || 'dha-secret-key-2026';
const PORT = process.env.PORT || 5000;
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3000';

const EMAIL_USER = process.env.EMAIL_USER;
const EMAIL_PASS = process.env.EMAIL_PASS;

const mailTransporter = EMAIL_USER && EMAIL_PASS
  ? nodemailer.createTransport({
      service: 'gmail',
      auth: { user: EMAIL_USER, pass: EMAIL_PASS }
    })
  : null;

const DATA_DIR = path.join(__dirname, 'data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');
const APPLICATIONS_FILE = path.join(DATA_DIR, 'applications.json');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

if (!fs.existsSync(USERS_FILE)) {
  fs.writeFileSync(USERS_FILE, JSON.stringify([]));
}

if (!fs.existsSync(APPLICATIONS_FILE)) {
  fs.writeFileSync(APPLICATIONS_FILE, JSON.stringify([]));
}

function readUsers() {
  try {
    return JSON.parse(fs.readFileSync(USERS_FILE, 'utf8'));
  } catch (e) {
    return [];
  }
}

function writeUsers(users) {
  fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));
}

function readApplications() {
  try {
    return JSON.parse(fs.readFileSync(APPLICATIONS_FILE, 'utf8'));
  } catch (e) {
    return [];
  }
}

function writeApplications(applications) {
  fs.writeFileSync(APPLICATIONS_FILE, JSON.stringify(applications, null, 2));
}

function validateEmail(email) {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
}

function validatePassword(password) {
  if (!password || password.length < 8) return 'Password must be at least 8 characters';
  if (!/[A-Z]/.test(password)) return 'Password must contain at least one uppercase letter';
  if (!/[a-z]/.test(password)) return 'Password must contain at least one lowercase letter';
  if (!/[0-9]/.test(password)) return 'Password must contain at least one number';
  return null;
}

function generateToken(user) {
  return jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
}

async function sendEmail({ to, subject, html }) {
  if (!mailTransporter) {
    console.warn('Email not configured (EMAIL_USER/EMAIL_PASS missing). Skipping send.');
    return;
  }

  await mailTransporter.sendMail({
    from: EMAIL_USER,
    to,
    subject,
    html
  });
}

function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) return res.status(401).json({ message: 'Access denied' });

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ message: 'Session expired. Please sign in again.' });
    req.user = user;
    next();
  });
}

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', storage: 'local', timestamp: new Date().toISOString() });
});

app.post('/api/auth/register', async (req, res) => {
  try {
    const { email, password, firstName, surname, idNo, phone, county, gender } = req.body;

    if (!email || !validateEmail(email)) {
      return res.status(400).json({ message: 'Please provide a valid email address' });
    }

    const passwordError = validatePassword(password);
    if (passwordError) {
      return res.status(400).json({ message: passwordError });
    }

    if (!firstName || !surname) {
      return res.status(400).json({ message: 'First name and surname are required' });
    }

    const users = readUsers();
    const existingUser = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    
    if (existingUser) {
      return res.status(400).json({ message: 'Email already registered. Please sign in or use forgot password.' });
    }

    const hashedPassword = bcrypt.hashSync(password, 10);
    const userId = uuidv4();
    const createdAt = new Date().toISOString();

    const newUser = {
      id: userId,
      email: email.toLowerCase(),
      password: hashedPassword,
      firstName,
      surname,
      idNo: idNo || '',
      phone: phone || '',
      county: county || '',
      gender: gender || '',
      createdAt
    };

    users.push(newUser);
    writeUsers(users);

    const token = generateToken({ id: userId, email: email.toLowerCase() });

    try {
      await sendEmail({
        to: newUser.email,
        subject: 'DHA Career Portal - Registration Received',
        html: `
          <div style="font-family: Arial, sans-serif; line-height: 1.5;">
            <h2>Registration Received</h2>
            <p>Dear ${firstName} ${surname},</p>
            <p>Your registration has been received successfully.</p>
            <p>You can now sign in and submit your application(s) on the DHA Career Portal.</p>
            <p style="color:#64748b;font-size:12px;">If you did not create this account, you can ignore this email.</p>
          </div>
        `
      });
    } catch (e) {
      console.error('Failed to send registration email:', e);
    }

    res.status(201).json({
      message: 'Registration successful',
      token,
      user: { id: userId, email: email.toLowerCase(), firstName, surname }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Registration failed. Please try again.' });
  }
});

app.post('/api/auth/login', (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const users = readUsers();
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());

    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const passwordMatch = bcrypt.compareSync(password, user.password);
    if (!passwordMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = generateToken(user);
    res.json({
      message: 'Login successful',
      token,
      user: { id: user.id, email: user.email, firstName: user.firstName, surname: user.surname }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Login failed. Please try again.' });
  }
});

app.post('/api/auth/forgot-password', async (req, res) => {
  const { email } = req.body;

  if (!email || !validateEmail(email)) {
    return res.status(400).json({ message: 'Please provide a valid email address' });
  }

  const users = readUsers();
  const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());

  if (user) {
    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
    const expiresAt = Date.now() + 60 * 60 * 1000;

    const updatedUsers = users.map(u => {
      if (u.id !== user.id) return u;
      return {
        ...u,
        resetPasswordTokenHash: tokenHash,
        resetPasswordExpiresAt: expiresAt
      };
    });
    writeUsers(updatedUsers);

    const resetLink = `${FRONTEND_URL.replace(/\/$/, '')}/reset-password?token=${rawToken}`;

    try {
      await sendEmail({
        to: user.email,
        subject: 'DHA Career Portal - Password Reset',
        html: `
          <div style="font-family: Arial, sans-serif; line-height: 1.5;">
            <h2>Password Reset Request</h2>
            <p>We received a request to reset your password.</p>
            <p><a href="${resetLink}">Click here to reset your password</a></p>
            <p>This link expires in 1 hour.</p>
            <p style="color:#64748b;font-size:12px;">If you did not request this, you can ignore this email.</p>
          </div>
        `
      });
    } catch (e) {
      console.error('Failed to send reset email:', e);
    }
  }

  res.status(200).json({
    message: 'If an account exists with this email, you will receive a password reset link.'
  });
});

app.post('/api/auth/reset-password', (req, res) => {
  const { token, newPassword } = req.body;

  if (!token || !newPassword) {
    return res.status(400).json({ message: 'Token and new password are required' });
  }

  const passwordError = validatePassword(newPassword);
  if (passwordError) {
    return res.status(400).json({ message: passwordError });
  }

  const users = readUsers();

  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
  const userIndex = users.findIndex(u => u.resetPasswordTokenHash === tokenHash);
  if (userIndex === -1) return res.status(400).json({ message: 'Invalid or expired reset token' });
  if (!users[userIndex].resetPasswordExpiresAt || Date.now() > users[userIndex].resetPasswordExpiresAt) {
    return res.status(400).json({ message: 'Invalid or expired reset token' });
  }

  const hashedPassword = bcrypt.hashSync(newPassword, 10);
  users[userIndex].password = hashedPassword;
  users[userIndex].resetPasswordTokenHash = null;
  users[userIndex].resetPasswordExpiresAt = null;
  writeUsers(users);

  res.status(200).json({ message: 'Password reset successful. You can now sign in with your new password.' });
});

app.get('/api/user', authenticateToken, (req, res) => {
  const users = readUsers();
  const user = users.find(u => u.id === req.user.id);

  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }

  res.json({
    id: user.id,
    email: user.email,
    firstName: user.firstName,
    surname: user.surname,
    phone: user.phone,
    county: user.county
  });
});

app.get('/api/applications', authenticateToken, (req, res) => {
  const applications = readApplications();
  const userApps = applications.filter(a => a.userId === req.user.id);
  res.json(userApps);
});

app.post('/api/applications', authenticateToken, async (req, res) => {
  try {
    const { jobId, jobTitle, jobRef, formData } = req.body;

    if (!formData || !jobId || !jobTitle || !jobRef) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const applications = readApplications();
    const existingApp = applications.find(a => a.userId === req.user.id && a.jobId === jobId);

    if (existingApp) {
      return res.status(400).json({ message: 'You have already applied for this position' });
    }

    const applicationId = uuidv4();
    const submittedAt = new Date().toISOString();
    const referenceNumber = `DHA/${jobRef.split('/')[1]}/${applicationId.slice(-6).toUpperCase()}`;

    const newApplication = {
      id: applicationId,
      userId: req.user.id,
      jobId,
      jobTitle,
      jobRef,
      formData,
      referenceNumber,
      status: 'submitted',
      submittedAt,
      updatedAt: null
    };

    applications.push(newApplication);
    writeApplications(applications);

    try {
      const users = readUsers();
      const user = users.find(u => u.id === req.user.id);
      if (user?.email) {
        await sendEmail({
          to: user.email,
          subject: 'DHA Career Portal - Application Submission Received',
          html: `
            <div style="font-family: Arial, sans-serif; line-height: 1.5;">
              <h2>Application Submission Received</h2>
              <p>Dear ${user.firstName || ''} ${user.surname || ''},</p>
              <p>We have received your application submission.</p>
              <p><strong>Job Title:</strong> ${jobTitle}</p>
              <p><strong>Job Reference:</strong> ${jobRef}</p>
              <p><strong>Your Reference Number:</strong> ${referenceNumber}</p>
              <p style="color:#64748b;font-size:12px;">Please keep the reference number for future correspondence.</p>
            </div>
          `
        });
      }
    } catch (e) {
      console.error('Failed to send application confirmation email:', e);
    }

    res.status(201).json({
      message: 'Application submitted successfully! Check your email for confirmation.',
      applicationId,
      referenceNumber,
      submittedAt
    });
  } catch (error) {
    console.error('Application error:', error);
    res.status(500).json({ message: 'Application submission failed. Please try again.' });
  }
});

app.put('/api/applications/:id', authenticateToken, (req, res) => {
  try {
    const applications = readApplications();
    const appIndex = applications.findIndex(a => a.id === req.params.id && a.userId === req.user.id);

    if (appIndex === -1) {
      return res.status(404).json({ message: 'Application not found' });
    }

    const updatedAt = new Date().toISOString();
    applications[appIndex] = {
      ...applications[appIndex],
      formData: { ...applications[appIndex].formData, ...req.body.formData },
      updatedAt
    };

    writeApplications(applications);

    res.json({ message: 'Application updated successfully' });
  } catch (error) {
    console.error('Update error:', error);
    res.status(500).json({ message: 'Error updating application' });
  }
});

app.get('/api/admin/applications/csv', authenticateToken, (req, res) => {
  try {
    const applications = readApplications();
    const users = readUsers();

    if (applications.length === 0) {
      return res.status(404).json({ message: 'No applications found' });
    }

    const headers = [
      'Application ID', 'Reference Number', 'Job Title', 'Job Ref', 'Status', 'Submitted At',
      'Email', 'First Name', 'Surname', 'ID Number', 'Phone', 'County', 'Gender',
      'Age', 'Ethnic Group', 'Home County', 'Disability Status',
      'Education Level 1', 'Field of Study 1', 'Institution 1', 'Year 1',
      'Work Field 1', 'Years 1', 'Professional Certifications', 'Statement of Suitability'
    ];

    const escapeCSV = (val) => {
      if (val === null || val === undefined) return '';
      const str = String(val).replace(/"/g, '""');
      return `"${str}"`;
    };

    const csvRows = [headers.join(',')];

    applications.forEach(app => {
      const user = users.find(u => u.id === app.userId);
      const fd = app.formData || {};
      const education = fd.educationBackground?.[0] || {};
      const experience = fd.workExperience?.[0] || {};

      const values = [
        escapeCSV(app.id),
        escapeCSV(app.referenceNumber),
        escapeCSV(app.jobTitle),
        escapeCSV(app.jobRef),
        escapeCSV(app.status),
        escapeCSV(app.submittedAt),
        escapeCSV(user?.email || ''),
        escapeCSV(user?.firstName || ''),
        escapeCSV(user?.surname || ''),
        escapeCSV(user?.idNo || ''),
        escapeCSV(user?.phone || ''),
        escapeCSV(user?.county || ''),
        escapeCSV(user?.gender || ''),
        escapeCSV(fd.age),
        escapeCSV(fd.ethnicGroup),
        escapeCSV(fd.homeCounty),
        escapeCSV(fd.disabilityStatus),
        escapeCSV(education.level),
        escapeCSV(education.fieldOfStudy),
        escapeCSV(education.institution),
        escapeCSV(education.year),
        escapeCSV(experience.field),
        escapeCSV(experience.years),
        escapeCSV(fd.professionalCerts),
        escapeCSV(fd.statementOfSuitability)
      ];

      csvRows.push(values.join(','));
    });

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=dha_applications_${new Date().toISOString().split('T')[0]}.csv`);
    res.send(csvRows.join('\n'));
  } catch (error) {
    console.error('CSV export error:', error);
    res.status(500).json({ message: 'Error exporting CSV' });
  }
});

app.listen(PORT, () => {
  console.log(`\n========================================`);
  console.log(`  DHA Portal Server`);
  console.log(`========================================`);
  console.log(`  Status: RUNNING`);
  console.log(`  Port: ${PORT}`);
  console.log(`  Storage: Local JSON files`);
  console.log(`  Data directory: ${DATA_DIR}`);
  console.log(`========================================\n`);
});
