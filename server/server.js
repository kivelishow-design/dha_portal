const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const db = require('./db');
const { sendGraphEmailWithRetry } = require('./services/graphEmailService');
const { validateGraphCredentials } = require('./config/graphAuth');
const {
  sanitizeInput,
  sanitizeEmail,
  validateEmailFormat,
  validatePassword,
  validatePhone,
  validateIdNumber,
  generateTempPassword,
  hashResetToken,
  generateRequestId,
} = require('./security/inputValidation');
const {
  securityHeaders,
  authLimiter,
  applicationLimiter,
  passwordResetLimiter,
  generalLimiter,
  csvExportLimiter,
  strictCorsOptions,
  securityMiddleware,
} = require('./security/securityMiddleware');
require('dotenv').config();

const app = express();

app.set('trust proxy', 1);

app.use(securityHeaders);
app.use(cors(strictCorsOptions));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));
app.use(securityMiddleware);

app.use('/api/', generalLimiter);

if (!process.env.JWT_SECRET) {
  console.error('FATAL: JWT_SECRET environment variable is required');
  process.exit(1);
}

const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRY = process.env.JWT_EXPIRY || '7d';
const PORT = process.env.PORT || 5000;
const BCRYPT_ROUNDS = 12;

function generateToken(user) {
  return jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: JWT_EXPIRY });
}

function authenticateToken(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Access denied. No token provided.', code: 'NO_TOKEN' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    req.requestId = generateRequestId();
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Session expired. Please sign in again.', code: 'TOKEN_EXPIRED' });
    }
    return res.status(403).json({ error: 'Invalid token.', code: 'INVALID_TOKEN' });
  }
}

app.get('/api/health', async (req, res) => {
  try {
    await db.query('SELECT 1');

    const graphConfigured = await validateGraphCredentials();

    res.json({
      status: 'ok',
      storage: 'postgresql',
      email: graphConfigured ? 'graph_api' : 'not_configured',
      timestamp: new Date().toISOString(),
      version: process.env.npm_package_version || '1.0.0',
    });
  } catch (e) {
    res.status(500).json({
      status: 'error',
      storage: 'postgresql',
      error: e.message,
      timestamp: new Date().toISOString(),
    });
  }
});

app.post('/api/auth/register', authLimiter, async (req, res) => {
  const client = await db.getClient();
  try {
    const { email, password, firstName, surname, idNo, phone, county, gender } = req.body;

    const sanitizedEmail = sanitizeEmail(email);
    if (!validateEmailFormat(sanitizedEmail)) {
      return res.status(400).json({ error: 'Please provide a valid email address.', code: 'INVALID_EMAIL' });
    }

    const passwordError = validatePassword(password);
    if (passwordError) {
      return res.status(400).json({ error: passwordError, code: 'WEAK_PASSWORD' });
    }

    const sanitizedFirstName = sanitizeInput(firstName);
    const sanitizedSurname = sanitizeInput(surname);

    if (!sanitizedFirstName || !sanitizedSurname) {
      return res.status(400).json({ error: 'First name and surname are required.', code: 'MISSING_NAME' });
    }

    if (phone && !validatePhone(phone)) {
      return res.status(400).json({ error: 'Please provide a valid phone number.', code: 'INVALID_PHONE' });
    }

    if (idNo && !validateIdNumber(idNo)) {
      return res.status(400).json({ error: 'Please provide a valid ID number.', code: 'INVALID_ID' });
    }

    await client.query('BEGIN');

    const existingUser = await client.query(
      'SELECT id FROM users WHERE LOWER(email) = LOWER($1)',
      [sanitizedEmail]
    );

    if (existingUser.rows.length > 0) {
      await client.query('ROLLBACK');
      return res.status(400).json({
        error: 'Email already registered. Please sign in or use forgot password.',
        code: 'EMAIL_EXISTS'
      });
    }

    const hashedPassword = bcrypt.hashSync(password, BCRYPT_ROUNDS);
    const userId = uuidv4();
    const now = new Date().toISOString();

    const result = await client.query(
      `INSERT INTO users (id, email, password, firstname, surname, idno, phone, county, gender, createdat)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       RETURNING id, email, firstname, surname`,
      [
        userId,
        sanitizedEmail,
        hashedPassword,
        sanitizedFirstName,
        sanitizedSurname,
        sanitizeInput(idNo) || '',
        sanitizeInput(phone) || '',
        sanitizeInput(county) || '',
        sanitizeInput(gender) || '',
        now,
      ]
    );

    await client.query('COMMIT');

    const newUser = result.rows[0];
    const token = generateToken({ id: userId, email: newUser.email });

    try {
      await sendGraphEmailWithRetry(
        newUser.email,
        'registration',
        { name: `${sanitizedFirstName} ${sanitizedSurname}` }
      );
    } catch (emailError) {
      console.error('Registration email failed:', emailError.message);
    }

    res.status(201).json({
      message: 'Registration successful',
      token,
      user: { id: userId, email: newUser.email, firstName: newUser.firstname, surname: newUser.surname },
    });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Registration failed. Please try again.', code: 'REGISTRATION_FAILED' });
  } finally {
    client.release();
  }
});

app.post('/api/auth/login', authLimiter, async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.', code: 'MISSING_CREDENTIALS' });
    }

    const sanitizedEmail = sanitizeEmail(email);

    const result = await db.query(
      `SELECT id, email, password, firstname, surname,
              temp_password, temp_password_expires_at, must_change_password
       FROM users WHERE LOWER(email) = LOWER($1)`,
      [sanitizedEmail]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid email or password.', code: 'INVALID_CREDENTIALS' });
    }

    const user = result.rows[0];
    let passwordMatch = false;
    let mustChangePassword = user.must_change_password;

    if (user.temp_password && user.temp_password_expires_at && Date.now() < user.temp_password_expires_at) {
      if (bcrypt.compareSync(password, user.temp_password)) {
        passwordMatch = true;
      }
    }

    if (!passwordMatch && bcrypt.compareSync(password, user.password)) {
      passwordMatch = true;
    }

    if (!passwordMatch) {
      return res.status(401).json({ error: 'Invalid email or password.', code: 'INVALID_CREDENTIALS' });
    }

    const token = generateToken(user);

    res.json({
      message: 'Login successful',
      token,
      mustChangePassword,
      user: { id: user.id, email: user.email, firstName: user.firstname, surname: user.surname },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed. Please try again.', code: 'LOGIN_FAILED' });
  }
});

app.post('/api/auth/change-password', authenticateToken, async (req, res) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body;
    const userId = req.user.id;

    if (!newPassword || !confirmPassword) {
      return res.status(400).json({ error: 'New password and confirmation are required.', code: 'MISSING_PASSWORDS' });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({ error: 'Passwords do not match.', code: 'PASSWORD_MISMATCH' });
    }

    const passwordError = validatePassword(newPassword);
    if (passwordError) {
      return res.status(400).json({ error: passwordError, code: 'WEAK_PASSWORD' });
    }

    const userResult = await db.query(
      'SELECT id, password, temp_password, temp_password_expires_at FROM users WHERE id = $1',
      [userId]
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({ error: 'User not found.', code: 'USER_NOT_FOUND' });
    }

    const user = userResult.rows[0];

    if (bcrypt.compareSync(newPassword, user.password)) {
      return res.status(400).json({ error: 'New password must be different from current password.', code: 'SAME_PASSWORD' });
    }

    let isPasswordValid = false;

    if (user.temp_password && user.temp_password_expires_at && Date.now() < user.temp_password_expires_at) {
      if (bcrypt.compareSync(currentPassword, user.temp_password)) {
        isPasswordValid = true;
      }
    }

    if (!isPasswordValid && bcrypt.compareSync(currentPassword, user.password)) {
      isPasswordValid = true;
    }

    if (!isPasswordValid) {
      return res.status(400).json({ error: 'Current password is incorrect.', code: 'WRONG_PASSWORD' });
    }

    const hashedPassword = bcrypt.hashSync(newPassword, BCRYPT_ROUNDS);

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

    res.json({ message: 'Password changed successfully.' });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({ error: 'Failed to change password. Please try again.', code: 'PASSWORD_CHANGE_FAILED' });
  }
});

app.post('/api/auth/forgot-password', passwordResetLimiter, async (req, res) => {
  const { email } = req.body;

  if (!email || !validateEmailFormat(email)) {
    return res.status(400).json({ error: 'Please provide a valid email address.', code: 'INVALID_EMAIL' });
  }

  try {
    const sanitizedEmail = sanitizeEmail(email);

    const result = await db.query(
      'SELECT id, email, firstname FROM users WHERE LOWER(email) = LOWER($1)',
      [sanitizedEmail]
    );

    if (result.rows.length > 0) {
      const user = result.rows[0];
      const tempPassword = generateTempPassword();
      const hashedTempPassword = bcrypt.hashSync(tempPassword, BCRYPT_ROUNDS);
      const expiresAt = Date.now() + 30 * 60 * 1000;

      await db.query(
        'UPDATE users SET temp_password = $1, temp_password_expires_at = $2, must_change_password = TRUE WHERE id = $3',
        [hashedTempPassword, expiresAt, user.id]
      );

      try {
        await sendGraphEmailWithRetry(
          user.email,
          'passwordReset',
          { name: user.firstname || 'User', tempPassword }
        );
      } catch (emailError) {
        console.error('Password reset email failed:', emailError.message);
      }
    }

    res.status(200).json({
      message: 'If an account exists with this email, you will receive password reset instructions.',
    });
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({ error: 'An error occurred. Please try again.', code: 'FORGOT_PASSWORD_FAILED' });
  }
});

app.post('/api/auth/reset-password', passwordResetLimiter, async (req, res) => {
  const { token, newPassword } = req.body;

  if (!token || !newPassword) {
    return res.status(400).json({ error: 'Token and new password are required.', code: 'MISSING_FIELDS' });
  }

  const passwordError = validatePassword(newPassword);
  if (passwordError) {
    return res.status(400).json({ error: passwordError, code: 'WEAK_PASSWORD' });
  }

  try {
    const tokenHash = hashResetToken(token);

    const result = await db.query(
      'SELECT id, reset_password_expires_at FROM users WHERE reset_password_token_hash = $1',
      [tokenHash]
    );

    if (result.rows.length === 0) {
      return res.status(400).json({ error: 'Invalid or expired reset token.', code: 'INVALID_TOKEN' });
    }

    const user = result.rows[0];
    if (!user.reset_password_expires_at || Date.now() > user.reset_password_expires_at) {
      return res.status(400).json({ error: 'Invalid or expired reset token.', code: 'EXPIRED_TOKEN' });
    }

    const hashedPassword = bcrypt.hashSync(newPassword, BCRYPT_ROUNDS);
    await db.query(
      'UPDATE users SET password = $1, reset_password_token_hash = NULL, reset_password_expires_at = NULL, updatedat = $2 WHERE id = $3',
      [hashedPassword, new Date().toISOString(), user.id]
    );

    res.status(200).json({ message: 'Password reset successful. You can now sign in with your new password.' });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({ error: 'An error occurred. Please try again.', code: 'RESET_PASSWORD_FAILED' });
  }
});

app.get('/api/user', authenticateToken, async (req, res) => {
  try {
    const result = await db.query(
      'SELECT id, email, firstname, surname, phone, county FROM users WHERE id = $1',
      [req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found.', code: 'USER_NOT_FOUND' });
    }

    const user = result.rows[0];
    res.json({
      id: user.id,
      email: user.email,
      firstName: user.firstname,
      surname: user.surname,
      phone: user.phone,
      county: user.county,
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ error: 'An error occurred.', code: 'GET_USER_FAILED' });
  }
});

app.get('/api/applications', authenticateToken, async (req, res) => {
  try {
    const result = await db.query(
      'SELECT id, jobid, jobtitle, jobref, formdata, referencenumber, status, submittedat, updatedat FROM applications WHERE userid = $1 ORDER BY submittedat DESC',
      [req.user.id]
    );

    const applications = result.rows.map((row) => ({
      id: row.id,
      jobId: row.jobid,
      jobTitle: row.jobtitle,
      jobRef: row.jobref,
      formData: row.formdata ? JSON.parse(row.formdata) : {},
      referenceNumber: row.referencenumber,
      status: row.status,
      submittedAt: row.submittedat,
      updatedAt: row.updatedat,
    }));

    res.json(applications);
  } catch (error) {
    console.error('Get applications error:', error);
    res.status(500).json({ error: 'An error occurred.', code: 'GET_APPLICATIONS_FAILED' });
  }
});

app.post('/api/applications', authenticateToken, applicationLimiter, async (req, res) => {
  const client = await db.getClient();
  try {
    const { jobId, jobTitle, jobRef, formData } = req.body;

    if (!formData || !jobId || !jobTitle || !jobRef) {
      return res.status(400).json({ error: 'Missing required fields.', code: 'MISSING_FIELDS' });
    }

    if (typeof formData !== 'object') {
      return res.status(400).json({ error: 'Invalid form data format.', code: 'INVALID_FORM_DATA' });
    }

    await client.query('BEGIN');

    const existingApp = await client.query(
      'SELECT id FROM applications WHERE userid = $1 AND jobid = $2',
      [req.user.id, jobId]
    );

    if (existingApp.rows.length > 0) {
      await client.query('ROLLBACK');
      return res.status(400).json({
        error: 'You have already applied for this position.',
        code: 'DUPLICATE_APPLICATION'
      });
    }

    const formDataIdNo = sanitizeInput(formData.idNo);
    if (formDataIdNo) {
      const existingIdNo = await client.query(
        'SELECT id, jobtitle, referencenumber FROM applications WHERE idno = $1',
        [formDataIdNo]
      );

      if (existingIdNo.rows.length > 0) {
        await client.query('ROLLBACK');
        return res.status(400).json({
          error: 'This National ID has already been used to apply for a position. Only one application per National ID is allowed.',
          code: 'ID_ALREADY_USED',
          jobTitle: existingIdNo.rows[0].jobtitle,
          referenceNumber: existingIdNo.rows[0].referencenumber
        });
      }
    }

    const applicationId = uuidv4();
    const submittedAt = new Date().toISOString();
    const refSuffix = applicationId.slice(-6).toUpperCase();
    const referenceNumber = `DHA/${jobRef.split('/')[1] || 'APP'}/${refSuffix}`;
    const formDataJson = JSON.stringify(formData);

    await client.query(
      `INSERT INTO applications (id, userid, jobid, jobtitle, jobref, formdata, idno, referencenumber, status, submittedat)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
      [applicationId, req.user.id, jobId, sanitizeInput(jobTitle), sanitizeInput(jobRef), formDataJson, formDataIdNo || '', referenceNumber, 'submitted', submittedAt]
    );

    await client.query('COMMIT');

    const userResult = await db.query('SELECT email, firstname, surname FROM users WHERE id = $1', [req.user.id]);
    const user = userResult.rows[0];

    if (user?.email) {
      try {
        await sendGraphEmailWithRetry(
          user.email,
          'applicationSubmitted',
          {
            name: `${user.firstname || ''} ${user.surname || ''}`.trim(),
            jobTitle,
            jobRef,
            referenceNumber,
            submittedAt: new Date(submittedAt).toLocaleString('en-KE', { timeZone: 'Africa/Nairobi' }),
          }
        );
      } catch (emailError) {
        console.error('Application confirmation email failed:', emailError.message);
      }
    }

    res.status(201).json({
      message: 'Application submitted successfully! Check your email for confirmation.',
      applicationId,
      referenceNumber,
      submittedAt,
    });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Application error:', error);
    res.status(500).json({ error: 'Application submission failed. Please try again.', code: 'APPLICATION_FAILED' });
  } finally {
    client.release();
  }
});

app.put('/api/applications/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    if (!id || typeof id !== 'string' || id.length > 100) {
      return res.status(400).json({ error: 'Invalid application ID.', code: 'INVALID_ID' });
    }

    const result = await db.query(
      'SELECT id FROM applications WHERE id = $1 AND userid = $2',
      [id, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Application not found.', code: 'NOT_FOUND' });
    }

    const updatedAt = new Date().toISOString();
    const formDataJson = JSON.stringify(req.body.formData);

    await db.query(
      'UPDATE applications SET formdata = $1, updatedat = $2 WHERE id = $3',
      [formDataJson, updatedAt, id]
    );

    res.json({ message: 'Application updated successfully.' });
  } catch (error) {
    console.error('Update error:', error);
    res.status(500).json({ error: 'Error updating application.', code: 'UPDATE_FAILED' });
  }
});

app.get('/api/admin/applications/csv', authenticateToken, csvExportLimiter, async (req, res) => {
  try {
    const appsResult = await db.query(
      `SELECT a.*, u.email, u.firstname, u.surname, u.idno, u.phone, u.county, u.gender
       FROM applications a
       JOIN users u ON a.userid = u.id
       ORDER BY a.submittedat DESC`
    );

    if (appsResult.rows.length === 0) {
      return res.status(404).json({ error: 'No applications found.', code: 'NO_DATA' });
    }

    const headers = [
      'Application ID', 'Reference Number', 'Job Title', 'Job Ref', 'Status', 'Submitted At',
      'Email', 'First Name', 'Surname', 'ID Number', 'Phone', 'County', 'Gender',
      'Age', 'Ethnic Group', 'Home County', 'Disability Status',
      'Education Level', 'Field of Study', 'Institution', 'Year',
      'Work Field', 'Years', 'Professional Certifications', 'Statement of Suitability',
    ];

    const escapeCSV = (val) => {
      if (val === null || val === undefined) return '';
      const str = String(val).replace(/"/g, '""');
      return `"${str}"`;
    };

    const csvRows = [headers.join(',')];

    appsResult.rows.forEach((app) => {
      let formData = {};
      try {
        formData = typeof app.formdata === 'string' ? JSON.parse(app.formdata) : app.formdata;
      } catch {
        // Ignore JSON parse errors
      }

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
        escapeCSV(formData.statementOfSuitability),
      ];

      csvRows.push(values.join(','));
    });

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename=dha_applications_${new Date().toISOString().split('T')[0]}.csv`);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.send('\ufeff' + csvRows.join('\n'));
  } catch (error) {
    console.error('CSV export error:', error);
    res.status(500).json({ error: 'Error exporting CSV.', code: 'CSV_EXPORT_FAILED' });
  }
});

app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint not found.', code: 'NOT_FOUND' });
});

app.use((err, req, res, _next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'An unexpected error occurred.', code: 'INTERNAL_ERROR' });
});

process.on('SIGTERM', async () => {
  console.log('SIGTERM received, closing database pool...');
  await db.pool.end();
  process.exit(0);
});

app.listen(PORT, () => {
  console.log('\n========================================');
  console.log('  DHA Portal Server v1.0.0');
  console.log('========================================');
  console.log('  Status: RUNNING');
  console.log(`  Port: ${PORT}`);
  console.log('  Storage: PostgreSQL');
  console.log(`  Database: ${process.env.DB_NAME || 'dha_portal'}`);
  console.log(`  Email: ${process.env.GRAPH_CLIENT_ID ? 'Microsoft Graph API' : 'Not configured'}`);
  console.log('========================================\n');
});
