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

app.set('trust proxy', 1);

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
    callback(null, true);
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
const EMAIL_FROM = process.env.EMAIL_FROM || EMAIL_USER;

let mailTransporter = null;

function initMailTransporter() {
  if (EMAIL_USER && EMAIL_PASS) {
    mailTransporter = nodemailer.createTransport({
      host: 'smtp.office365.com',
      port: 587,
      secure: false,
      tls: { ciphers: 'SSLv3' },
      auth: {
        user: EMAIL_USER,
        pass: EMAIL_PASS
      }
    });
  }
}
initMailTransporter();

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
    console.warn('Email not configured (EMAIL_USER/EMAIL_PASS missing). Skipping email to:', to);
    console.log('Email content:', { to, subject });
    return;
  }

  try {
    await mailTransporter.sendMail({
      from: EMAIL_FROM,
      to,
      subject,
      html
    });
    console.log('Email sent successfully to:', to);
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

app.post('/api/auth/register', async (req, res) => {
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

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const result = await db.query(
      'SELECT id, email, password, firstname, surname, temp_password, temp_password_expires_at, must_change_password FROM users WHERE LOWER(email) = LOWER($1)',
      [email]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const user = result.rows[0];
    let passwordMatch = false;
    let isTempPassword = false;
    let mustChangePassword = user.must_change_password;

    if (user.temp_password && user.temp_password_expires_at && Date.now() < user.temp_password_expires_at) {
      if (bcrypt.compareSync(password, user.temp_password)) {
        passwordMatch = true;
        isTempPassword = true;
      }
    }

    if (!passwordMatch && bcrypt.compareSync(password, user.password)) {
      passwordMatch = true;
    }

    if (!passwordMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = generateToken(user);
    res.json({
      message: 'Login successful',
      token,
      mustChangePassword,
      user: { id: user.id, email: user.email, firstName: user.firstname, surname: user.surname }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Login failed. Please try again.' });
  }
});

app.post('/api/auth/change-password', authenticateToken, async (req, res) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body;
    const userId = req.user.id;

    if (!newPassword || !confirmPassword) {
      return res.status(400).json({ message: 'New password and confirmation are required' });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({ message: 'Passwords do not match' });
    }

    const passwordError = validatePassword(newPassword);
    if (passwordError) {
      return res.status(400).json({ message: passwordError });
    }

    const userResult = await db.query(
      'SELECT id, password, temp_password, temp_password_expires_at FROM users WHERE id = $1',
      [userId]
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    const user = userResult.rows[0];
    let isTempPasswordValid = false;

    if (user.temp_password && user.temp_password_expires_at && Date.now() < user.temp_password_expires_at) {
      if (bcrypt.compareSync(currentPassword, user.temp_password)) {
        isTempPasswordValid = true;
      }
    }

    if (!isTempPasswordValid && !bcrypt.compareSync(currentPassword, user.password)) {
      return res.status(400).json({ message: 'Current password is incorrect' });
    }

    const hashedPassword = bcrypt.hashSync(newPassword, 10);

    await db.query(
      `UPDATE users SET 
        password = $1, 
        temp_password = NULL, 
        temp_password_expires_at = NULL, 
        must_change_password = FALSE,
        updatedat = CURRENT_TIMESTAMP 
      WHERE id = $2`,
      [hashedPassword, userId]
    );

    res.json({ message: 'Password changed successfully' });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({ message: 'Failed to change password. Please try again.' });
  }
});

app.post('/api/auth/forgot-password', async (req, res) => {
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
      const tempPassword = crypto.randomBytes(8).toString('hex') + 'A1!';
      const hashedTempPassword = bcrypt.hashSync(tempPassword, 10);
      const expiresAt = Date.now() + 30 * 60 * 1000;

      await db.query(
        'UPDATE users SET temp_password = $1, temp_password_expires_at = $2, must_change_password = TRUE WHERE id = $3',
        [hashedTempPassword, expiresAt, user.id]
      );

      await sendEmail({
        to: user.email,
        subject: 'DHA Career Portal - Your Temporary Password',
        html: `
          <div style="font-family: Arial, sans-serif; line-height: 1.6; max-width: 600px; margin: 0 auto;">
            <div style="background: #0d1b2a; padding: 20px; text-align: center;">
              <h1 style="color: #00AADF; margin: 0; font-size: 24px;">DHA Career Portal</h1>
            </div>
            <div style="padding: 30px; background: #f7fafc;">
              <h2 style="color: #0d1b2a; margin-top: 0;">Password Reset Request</h2>
              <p>Dear ${user.firstname || 'Applicant'},</p>
              <p>We received a request to reset your password. Please use the temporary password below to sign in:</p>
              <div style="background: #fff; border: 2px dashed #00AADF; padding: 20px; text-align: center; margin: 20px 0; border-radius: 8px;">
                <p style="font-size: 18px; font-weight: bold; color: #0d1b2a; margin: 0; letter-spacing: 2px;">${tempPassword}</p>
              </div>
              <p style="color: #e53e3e; font-weight: 600;">Important:</p>
              <ul style="color: #64748b;">
                <li>This temporary password expires in <strong>30 minutes</strong></li>
                <li>You will be required to change your password upon login</li>
                <li>Your new password must be at least 8 characters and include uppercase, lowercase, and a number</li>
              </ul>
              <p style="color: #64748b; font-size: 12px; margin-top: 30px;">If you did not request this password reset, please ignore this email. Your account security remains intact.</p>
              <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 20px 0;">
              <p style="color: #64748b; font-size: 11px; text-align: center;">© 2025 Digital Health Agency, Kenya. All rights reserved.</p>
            </div>
          </div>
        `
      });
    }

    res.status(200).json({
      message: 'If an account exists with this email, you will receive a temporary password.'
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
        subject: `DHA Career Portal - Application Received: ${jobTitle}`,
        html: `
          <div style="font-family: Arial, sans-serif; line-height: 1.6; max-width: 600px; margin: 0 auto;">
            <div style="background: #0d1b2a; padding: 20px; text-align: center;">
              <h1 style="color: #00AADF; margin: 0; font-size: 24px;">DHA Career Portal</h1>
              <p style="color: #fff; margin: 5px 0 0; font-size: 12px;">Digital Health Agency, Kenya</p>
            </div>
            <div style="padding: 30px; background: #f7fafc;">
              <div style="background: #fff; border-radius: 12px; padding: 25px; margin-bottom: 20px; border-left: 4px solid #38a169;">
                <h2 style="color: #38a169; margin: 0 0 15px; font-size: 20px;">Application Successfully Submitted</h2>
                <p style="color: #64748b; margin: 0;">Your application has been received and is being processed.</p>
              </div>
              <p>Dear <strong>${user.firstname || ''} ${user.surname || ''}</strong>,</p>
              <p>Thank you for applying for a position with the Digital Health Agency. We have received your application as follows:</p>
              <div style="background: #fff; border-radius: 8px; padding: 20px; margin: 20px 0; border: 1px solid #e2e8f0;">
                <table style="width: 100%; border-collapse: collapse;">
                  <tr>
                    <td style="color: #64748b; padding: 8px 0; border-bottom: 1px solid #e2e8f0;"><strong>Position:</strong></td>
                    <td style="color: #0d1b2a; padding: 8px 0; border-bottom: 1px solid #e2e8f0;">${jobTitle}</td>
                  </tr>
                  <tr>
                    <td style="color: #64748b; padding: 8px 0; border-bottom: 1px solid #e2e8f0;"><strong>Reference:</strong></td>
                    <td style="color: #0d1b2a; padding: 8px 0; border-bottom: 1px solid #e2e8f0; font-family: monospace;">${jobRef}</td>
                  </tr>
                  <tr>
                    <td style="color: #64748b; padding: 8px 0;"><strong>Your Reference No:</strong></td>
                    <td style="color: #00AADF; padding: 8px 0; font-weight: bold; font-family: monospace; font-size: 16px;">${referenceNumber}</td>
                  </tr>
                </table>
              </div>
              <div style="background: #e6f7fd; border-radius: 8px; padding: 15px; margin: 20px 0;">
                <p style="margin: 0; color: #0088b8; font-size: 14px;"><strong>Important:</strong></p>
                <ul style="margin: 10px 0 0; padding-left: 20px; color: #64748b; font-size: 13px;">
                  <li>Please save your reference number for future correspondence</li>
                  <li>Only shortlisted candidates will be contacted</li>
                  <li>Applications are free of charge</li>
                </ul>
              </div>
              <p style="color: #64748b; font-size: 13px;">We wish you the best in your application process.</p>
              <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 25px 0;">
              <p style="color: #64748b; font-size: 11px; text-align: center;">© 2025 Digital Health Agency, Kenya. All rights reserved.<br>This is an automated message, please do not reply.</p>
            </div>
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
