const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const crypto = require('crypto');
const nodemailer = require('nodemailer');
const rateLimit = require('express-rate-limit');
const helmet = require('helmet');
const db = require('./db');
require('dotenv').config();

const app = express();

app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:"],
    },
  },
  crossOriginEmbedderPolicy: false,
}));

const corsOptions = {
  origin: function (origin, callback) {
    const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:3000').split(',');
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
};
app.use(cors(corsOptions));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { message: 'Too many attempts. Please try again after 15 minutes.' },
  standardHeaders: true,
  legacyHeaders: false,
});

const generalLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 100,
  message: { message: 'Too many requests. Please slow down.' },
  standardHeaders: true,
  legacyHeaders: false,
});

app.use('/api/', generalLimiter);

if (!process.env.JWT_SECRET) {
  console.error('FATAL: JWT_SECRET environment variable is required');
  process.exit(1);
}
const JWT_SECRET = process.env.JWT_SECRET;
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

function sanitizeString(str) {
  if (typeof str !== 'string') return '';
  return str.replace(/[<>\"'&]/g, '').trim();
}

function validateEmail(email) {
  if (!email || typeof email !== 'string') return false;
  const re = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return re.test(email.trim());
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

  try {
    await mailTransporter.sendMail({
      from: EMAIL_USER,
      to,
      subject,
      html
    });
  } catch (e) {
    console.error('Failed to send email:', e);
  }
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

app.get('/api/health', async (req, res) => {
  try {
    await db.query('SELECT 1');
    res.json({ status: 'ok', storage: 'postgresql', timestamp: new Date().toISOString() });
  } catch (e) {
    res.status(500).json({ status: 'error', storage: 'postgresql', error: e.message });
  }
});

app.post('/api/auth/register', authLimiter, async (req, res) => {
  const client = await db.getClient();
  try {
    const { email, password, firstName, surname, idNo, phone, county, gender } = req.body;

    if (!email || !validateEmail(email)) {
      return res.status(400).json({ message: 'Please provide a valid email address' });
    }

    const passwordError = validatePassword(password);
    if (passwordError) {
      return res.status(400).json({ message: passwordError });
    }

    const sanitizedFirstName = sanitizeString(firstName);
    const sanitizedSurname = sanitizeString(surname);

    if (!sanitizedFirstName || !sanitizedSurname) {
      return res.status(400).json({ message: 'First name and surname are required' });
    }

    await client.query('BEGIN');

    const existingUser = await client.query(
      'SELECT id FROM users WHERE LOWER(email) = LOWER($1)',
      [email]
    );
    
    if (existingUser.rows.length > 0) {
      await client.query('ROLLBACK');
      return res.status(400).json({ message: 'Email already registered. Please sign in or use forgot password.' });
    }

    const hashedPassword = bcrypt.hashSync(password, 10);
    const userId = uuidv4();
    const now = new Date().toISOString();

    const result = await client.query(
      `INSERT INTO users (id, email, password, firstname, surname, idno, phone, county, gender, createdat) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) 
       RETURNING id, email, firstname, surname`,
      [userId, email.toLowerCase().trim(), hashedPassword, sanitizedFirstName, sanitizedSurname, sanitizeString(idNo) || '', sanitizeString(phone) || '', sanitizeString(county) || '', sanitizeString(gender) || '', now]
    );

    await client.query('COMMIT');

    const newUser = result.rows[0];
    const token = generateToken({ id: userId, email: newUser.email });

    await sendEmail({
      to: newUser.email,
      subject: 'DHA Career Portal - Registration Received',
      html: `
        <div style="font-family: Arial, sans-serif; line-height: 1.5;">
          <h2>Registration Received</h2>
          <p>Dear ${sanitizedFirstName} ${sanitizedSurname},</p>
          <p>Your registration has been received successfully.</p>
          <p>You can now sign in and submit your application(s) on the DHA Career Portal.</p>
          <p style="color:#64748b;font-size:12px;">If you did not create this account, you can ignore this email.</p>
        </div>
      `
    });

    res.status(201).json({
      message: 'Registration successful',
      token,
      user: { id: userId, email: newUser.email, firstName: newUser.firstname, surname: newUser.surname }
    });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Registration failed. Please try again.' });
  } finally {
    client.release();
  }
});

app.post('/api/auth/login', authLimiter, async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const result = await db.query(
      'SELECT id, email, password, firstname, surname FROM users WHERE LOWER(email) = LOWER($1)',
      [email]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const user = result.rows[0];
    const passwordMatch = bcrypt.compareSync(password, user.password);
    if (!passwordMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = generateToken(user);
    res.json({
      message: 'Login successful',
      token,
      user: { id: user.id, email: user.email, firstName: user.firstname, surname: user.surname }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Login failed. Please try again.' });
  }
});

app.post('/api/auth/forgot-password', authLimiter, async (req, res) => {
  const { email } = req.body;

  if (!email || !validateEmail(email)) {
    return res.status(400).json({ message: 'Please provide a valid email address' });
  }

  try {
    const result = await db.query(
      'SELECT id, email, firstname FROM users WHERE LOWER(email) = LOWER($1)',
      [email]
    );

    if (result.rows.length > 0) {
      const user = result.rows[0];
      const rawToken = crypto.randomBytes(32).toString('hex');
      const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
      const expiresAt = Date.now() + 60 * 60 * 1000;

      await db.query(
        'UPDATE users SET reset_password_token_hash = $1, reset_password_expires_at = $2 WHERE id = $3',
        [tokenHash, expiresAt, user.id]
      );

      const resetLink = `${FRONTEND_URL.replace(/\/$/, '')}/reset-password?token=${rawToken}`;

      await sendEmail({
        to: user.email,
        subject: 'DHA Career Portal - Password Reset',
        html: `
          <div style="font-family: Arial, sans-serif; line-height: 1.5;">
            <h2>Password Reset Request</h2>
            <p>Dear ${user.firstname || ''},</p>
            <p>We received a request to reset your password.</p>
            <p><a href="${resetLink}">Click here to reset your password</a></p>
            <p>This link expires in 1 hour.</p>
            <p style="color:#64748b;font-size:12px;">If you did not request this, you can ignore this email.</p>
          </div>
        `
      });
    }

    res.status(200).json({
      message: 'If an account exists with this email, you will receive a password reset link.'
    });
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({ message: 'An error occurred. Please try again.' });
  }
});

app.post('/api/auth/reset-password', async (req, res) => {
  const { token, newPassword } = req.body;

  if (!token || !newPassword) {
    return res.status(400).json({ message: 'Token and new password are required' });
  }

  const passwordError = validatePassword(newPassword);
  if (passwordError) {
    return res.status(400).json({ message: passwordError });
  }

  try {
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
    
    const result = await db.query(
      'SELECT id, reset_password_expires_at FROM users WHERE reset_password_token_hash = $1',
      [tokenHash]
    );

    if (result.rows.length === 0) {
      return res.status(400).json({ message: 'Invalid or expired reset token' });
    }

    const user = result.rows[0];
    if (!user.reset_password_expires_at || Date.now() > user.reset_password_expires_at) {
      return res.status(400).json({ message: 'Invalid or expired reset token' });
    }

    const hashedPassword = bcrypt.hashSync(newPassword, 10);
    await db.query(
      'UPDATE users SET password = $1, reset_password_token_hash = NULL, reset_password_expires_at = NULL, updatedat = $2 WHERE id = $3',
      [hashedPassword, new Date().toISOString(), user.id]
    );

    res.status(200).json({ message: 'Password reset successful. You can now sign in with your new password.' });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({ message: 'An error occurred. Please try again.' });
  }
});

app.get('/api/user', authenticateToken, async (req, res) => {
  try {
    const result = await db.query(
      'SELECT id, email, firstname, surname, phone, county FROM users WHERE id = $1',
      [req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    const user = result.rows[0];
    res.json({
      id: user.id,
      email: user.email,
      firstName: user.firstname,
      surname: user.surname,
      phone: user.phone,
      county: user.county
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ message: 'An error occurred' });
  }
});

app.get('/api/applications', authenticateToken, async (req, res) => {
  try {
    const result = await db.query(
      'SELECT id, jobid, jobtitle, jobref, formdata, referencenumber, status, submittedat, updatedat FROM applications WHERE userid = $1 ORDER BY submittedat DESC',
      [req.user.id]
    );

    const applications = result.rows.map(row => ({
      id: row.id,
      jobId: row.jobid,
      jobTitle: row.jobtitle,
      jobRef: row.jobref,
      formData: row.formdata ? JSON.parse(row.formdata) : {},
      referenceNumber: row.referencenumber,
      status: row.status,
      submittedAt: row.submittedat,
      updatedAt: row.updatedat
    }));

    res.json(applications);
  } catch (error) {
    console.error('Get applications error:', error);
    res.status(500).json({ message: 'An error occurred' });
  }
});

app.post('/api/applications', authenticateToken, async (req, res) => {
  const client = await db.getClient();
  try {
    const { jobId, jobTitle, jobRef, formData } = req.body;

    if (!formData || !jobId || !jobTitle || !jobRef) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    await client.query('BEGIN');

    const existingApp = await client.query(
      'SELECT id FROM applications WHERE userid = $1 AND jobid = $2',
      [req.user.id, jobId]
    );

    if (existingApp.rows.length > 0) {
      await client.query('ROLLBACK');
      return res.status(400).json({ message: 'You have already applied for this position' });
    }

    const applicationId = uuidv4();
    const submittedAt = new Date().toISOString();
    const referenceNumber = `DHA/${jobRef.split('/')[1]}/${applicationId.slice(-6).toUpperCase()}`;
    const formDataJson = JSON.stringify(formData);

    await client.query(
      `INSERT INTO applications (id, userid, jobid, jobtitle, jobref, formdata, referencenumber, status, submittedat) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
      [applicationId, req.user.id, jobId, jobTitle, jobRef, formDataJson, referenceNumber, 'submitted', submittedAt]
    );

    await client.query('COMMIT');

    const userResult = await db.query('SELECT email, firstname, surname FROM users WHERE id = $1', [req.user.id]);
    const user = userResult.rows[0];

    if (user?.email) {
      await sendEmail({
        to: user.email,
        subject: 'DHA Career Portal - Application Submission Received',
        html: `
          <div style="font-family: Arial, sans-serif; line-height: 1.5;">
            <h2>Application Submission Received</h2>
            <p>Dear ${user.firstname || ''} ${user.surname || ''},</p>
            <p>We have received your application submission.</p>
            <p><strong>Job Title:</strong> ${jobTitle}</p>
            <p><strong>Job Reference:</strong> ${jobRef}</p>
            <p><strong>Your Reference Number:</strong> ${referenceNumber}</p>
            <p style="color:#64748b;font-size:12px;">Please keep the reference number for future correspondence.</p>
          </div>
        `
      });
    }

    res.status(201).json({
      message: 'Application submitted successfully! Check your email for confirmation.',
      applicationId,
      referenceNumber,
      submittedAt
    });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Application error:', error);
    res.status(500).json({ message: 'Application submission failed. Please try again.' });
  } finally {
    client.release();
  }
});

app.put('/api/applications/:id', authenticateToken, async (req, res) => {
  try {
    const result = await db.query(
      'SELECT id FROM applications WHERE id = $1 AND userid = $2',
      [req.params.id, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Application not found' });
    }

    const updatedAt = new Date().toISOString();
    const formDataJson = JSON.stringify(req.body.formData);

    await db.query(
      'UPDATE applications SET formdata = $1, updatedat = $2 WHERE id = $3',
      [formDataJson, updatedAt, req.params.id]
    );

    res.json({ message: 'Application updated successfully' });
  } catch (error) {
    console.error('Update error:', error);
    res.status(500).json({ message: 'Error updating application' });
  }
});

app.get('/api/admin/applications/csv', authenticateToken, async (req, res) => {
  try {
    const appsResult = await db.query(
      `SELECT a.*, u.email, u.firstname, u.surname, u.idno, u.phone, u.county, u.gender 
       FROM applications a 
       JOIN users u ON a.userid = u.id 
       ORDER BY a.submittedat DESC`
    );

    if (appsResult.rows.length === 0) {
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

    appsResult.rows.forEach(app => {
      let formData = {};
      try {
        formData = typeof app.formdata === 'string' ? JSON.parse(app.formdata) : app.formdata;
      } catch (e) {}
      
      const education = formData.educationBackground?.[0] || {};
      const experience = formData.workExperience?.[0] || {};

      const values = [
        escapeCSV(app.id),
        escapeCSV(app.referencenumber),
        escapeCSV(app.jobtitle),
        escapeCSV(app.jobref),
        escapeCSV(app.status),
        escapeCSV(app.submittedat),
        escapeCSV(app.email),
        escapeCSV(app.firstname),
        escapeCSV(app.surname),
        escapeCSV(app.idno),
        escapeCSV(app.phone),
        escapeCSV(app.county),
        escapeCSV(app.gender),
        escapeCSV(formData.age),
        escapeCSV(formData.ethnicGroup),
        escapeCSV(formData.homeCounty),
        escapeCSV(formData.disabilityStatus),
        escapeCSV(education.level),
        escapeCSV(education.fieldOfStudy),
        escapeCSV(education.institution),
        escapeCSV(education.year),
        escapeCSV(experience.field),
        escapeCSV(experience.years),
        escapeCSV(formData.professionalCerts),
        escapeCSV(formData.statementOfSuitability)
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

process.on('SIGTERM', async () => {
  console.log('SIGTERM received, closing database pool...');
  await db.pool.end();
  process.exit(0);
});

app.listen(PORT, () => {
  console.log(`\n========================================`);
  console.log(`  DHA Portal Server`);
  console.log(`========================================`);
  console.log(`  Status: RUNNING`);
  console.log(`  Port: ${PORT}`);
  console.log(`  Storage: PostgreSQL`);
  console.log(`  Database: dha_portal`);
  console.log(`========================================\n`);
});
