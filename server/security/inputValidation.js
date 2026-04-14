const crypto = require('crypto');

const sanitizeInput = (str) => {
  if (typeof str !== 'string') return '';
  return str.replace(/[<>\"'&;]/g, '').trim().substring(0, 1000);
};

const sanitizeEmail = (email) => {
  if (typeof email !== 'string') return '';
  return email.toLowerCase().trim().replace(/[<>\s]/g, '').substring(0, 254);
};

const validateEmailFormat = (email) => {
  if (!email || typeof email !== 'string') return false;
  const re = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return re.test(email.trim());
};

const validatePassword = (password) => {
  if (!password || password.length < 8) return 'Password must be at least 8 characters';
  if (password.length > 128) return 'Password must not exceed 128 characters';
  if (!/[A-Z]/.test(password)) return 'Password must contain at least one uppercase letter';
  if (!/[a-z]/.test(password)) return 'Password must contain at least one lowercase letter';
  if (!/[0-9]/.test(password)) return 'Password must contain at least one number';
  if (/[\s<>\"'&;]/.test(password)) return 'Password contains invalid characters';
  return null;
};

const validatePhone = (phone) => {
  if (!phone) return true;
  const cleanPhone = phone.replace(/[\s\-()]/g, '');
  return /^\+?[0-9]{9,15}$/.test(cleanPhone);
};

const validateIdNumber = (idNo) => {
  if (!idNo) return true;
  const digitsOnly = idNo.replace(/\D/g, '');
  return /^[0-9]{7,8}$/.test(digitsOnly);
};

const generateToken = (user) => {
  const payload = {
    id: user.id,
    email: user.email,
    iat: Math.floor(Date.now() / 1000),
  };
  return crypto.createHmac('sha256', process.env.JWT_SECRET)
    .update(JSON.stringify(payload))
    .digest('hex');
};

const hashResetToken = (token) => {
  return crypto.createHash('sha256').update(token).digest('hex');
};

const generateSecureToken = (length = 32) => {
  return crypto.randomBytes(length).toString('hex');
};

const generateTempPassword = () => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789!@#$%';
  let password = '';
  const randomBytes = crypto.randomBytes(12);
  for (let i = 0; i < 12; i++) {
    password += chars[randomBytes[i] % chars.length];
  }
  if (!/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/[0-9]/.test(password)) {
    return generateTempPassword();
  }
  return password;
};

const rateLimitKey = (req) => {
  const ip = req.ip || req.connection.remoteAddress;
  const userAgent = req.headers['user-agent'] || '';
  return crypto.createHash('sha256').update(ip + userAgent).digest('hex').substring(0, 16);
};

const validateJsonStructure = (data, schema) => {
  for (const key of schema.required || []) {
    if (!(key in data)) {
      return { valid: false, error: `Missing required field: ${key}` };
    }
  }

  for (const [key, type] of Object.entries(schema.types || {})) {
    if (key in data && data[key] !== null && data[key] !== undefined) {
      if (typeof data[key] !== type) {
        return { valid: false, error: `Field '${key}' must be of type ${type}` };
      }
    }
  }

  return { valid: true };
};

const escapeHtml = (str) => {
  if (typeof str !== 'string') return '';
  const htmlEscapes = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    '\'': '&#x27;',
    '/': '&#x2F;',
  };
  return str.replace(/[&<>"'\/]/g, (char) => htmlEscapes[char]);
};

const generateRequestId = () => {
  return `${Date.now()}-${crypto.randomBytes(8).toString('hex')}`;
};

module.exports = {
  sanitizeInput,
  sanitizeEmail,
  validateEmailFormat,
  validatePassword,
  validatePhone,
  validateIdNumber,
  generateToken,
  hashResetToken,
  generateSecureToken,
  generateTempPassword,
  rateLimitKey,
  validateJsonStructure,
  escapeHtml,
  generateRequestId,
};
