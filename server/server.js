const express = require('express');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');
const rateLimit = require('express-rate-limit');
const helmet = require('helmet');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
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

const generalLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 100,
  message: { message: 'Too many requests. Please slow down.' },
  standardHeaders: true,
  legacyHeaders: false,
});

app.use('/api/', generalLimiter);

const PORT = process.env.PORT || 5000;

const UPLOAD_DIR = path.join(__dirname, 'uploads');
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, UPLOAD_DIR);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + uuidv4().slice(0, 8);
    cb(null, uniqueSuffix + '-' + file.originalname);
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowedMimeTypes = [
      'application/pdf',
      'application/x-pdf',
      'application/octet-stream'
    ];
    
    if (allowedMimeTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed'));
    }
  }
});

const PDF_SIGNATURES = [
  { hex: '25 50 44 46', offset: 0 },
  { hex: '25 50 44 46 2d', offset: 0 }
];

const DANGEROUS_PATTERNS = [
  /<script/i,
  /javascript:/i,
  /on\w+\s*=/i,
  /<iframe/i,
  /<object/i,
  /<embed/i,
  /<applet/i,
  /<svg.*onload/i,
  /eval\s*\(/i,
  /expression\s*\(/i,
  /data:\s*text\/html/i,
  /<\?php/i,
  /<\?xml/i,
  /<html/i,
  /<head/i,
  /<body/i,
  /<\!DOCTYPE/i,
];

const MALWARE_SIGNATURES = [
  /TVnQAAAAAAP4AAgABAAIA/i,
  /UklGRl9AAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgA/i,
  /AVEAAAAHAAEA/i,
];

function analyzeFileContent(filePath) {
  try {
    const buffer = Buffer.alloc(8192);
    const fd = fs.openSync(filePath, 'r');
    const bytesRead = fs.readSync(fd, buffer, 0, 8192, 0);
    fs.closeSync(fd);
    
    const firstBytes = buffer.slice(0, 5).toString('hex').toLowerCase();
    
    const isPdfSignature = firstBytes.startsWith('25504446');
    if (!isPdfSignature) {
      return { valid: false, error: 'Invalid file format - not a valid PDF' };
    }
    
    const content = buffer.slice(0, bytesRead).toString('utf8');
    
    for (const pattern of DANGEROUS_PATTERNS) {
      if (pattern.test(content)) {
        return { valid: false, error: 'File contains potentially dangerous content' };
      }
    }
    
    for (const sig of MALWARE_SIGNATURES) {
      if (sig.test(content)) {
        return { valid: false, error: 'File contains suspicious patterns' };
      }
    }
    
    const nullBytes = (content.match(/\x00/g) || []).length;
    if (nullBytes > bytesRead * 0.3) {
      return { valid: false, error: 'File contains excessive null bytes' };
    }
    
    return { valid: true };
    
  } catch (error) {
    return { valid: false, error: 'Failed to analyze file content' };
  }
}

function sanitizeString(str) {
  if (typeof str !== 'string') return '';
  return str.replace(/[<>"'&]/g, '').trim();
}

function validateInput(value, type) {
  if (value === undefined || value === null) return { valid: false };
  
  const strValue = String(value);
  
  switch (type) {
    case 'idNo':
      if (!/^\d{8,9}$/.test(strValue)) return { valid: false };
      return { valid: true, value: strValue };
    
    case 'jobId':
      if (!/^\d+$/.test(strValue)) return { valid: false };
      return { valid: true, value: strValue };
    
    case 'reference':
      if (!/^DHA\/[\w\/]+\/\w{6}$/i.test(strValue)) return { valid: false };
      return { valid: true, value: strValue };
    
    case 'json':
      try {
        const parsed = JSON.parse(strValue);
        return { valid: true, value: parsed };
      } catch {
        return { valid: false };
      }
    
    default:
      return { valid: true, value: strValue.slice(0, 10000) };
  }
}

function validateIdNumber(idNo) {
  if (!idNo || typeof idNo !== 'string') return { valid: false, error: 'ID number is required' };
  const cleaned = idNo.replace(/\s/g, '');
  if (!/^\d{8,9}$/.test(cleaned)) {
    return { valid: false, error: 'ID number must be 8 or 9 digits' };
  }
  return { valid: true, idNo: cleaned };
}

function sanitizeFormData(data) {
  const safe = {};
  const allowedFields = [
    'firstName', 'otherName', 'surname', 'idNo', 'age', 'gender',
    'ethnicGroup', 'homeCounty', 'subCounty', 'disabilityStatus',
    'vacancyNumber', 'jobGroup', 'email', 'phone', 'professionalCerts',
    'statementOfSuitability', 'educationBackground', 'workExperience'
  ];
  
  for (const field of allowedFields) {
    if (data[field] !== undefined) {
      if (typeof data[field] === 'string') {
        safe[field] = sanitizeString(data[field]);
      } else if (Array.isArray(data[field])) {
        safe[field] = data[field].map(item => {
          if (typeof item === 'string') return sanitizeString(item);
          if (typeof item === 'object') {
            const sanitized = {};
            for (const key of Object.keys(item)) {
              if (typeof item[key] === 'string') {
                sanitized[key] = sanitizeString(item[key]);
              } else {
                sanitized[key] = item[key];
              }
            }
            return sanitized;
          }
          return item;
        });
      } else {
        safe[field] = data[field];
      }
    }
  }
  
  return safe;
}

app.post('/api/upload', upload.single('file'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }
    
    const analysis = analyzeFileContent(req.file.path);
    if (!analysis.valid) {
      fs.unlinkSync(req.file.path);
      return res.status(400).json({ message: analysis.error });
    }
    
    const ext = path.extname(req.file.originalname).toLowerCase();
    const storedFilename = req.file.filename;
    const fileUrl = `/api/uploads/${storedFilename}`;
    
    res.json({
      message: 'File uploaded successfully',
      filename: storedFilename,
      originalName: req.file.originalname,
      size: req.file.size,
      url: fileUrl
    });
    
  } catch (error) {
    console.error('Upload error:', error);
    if (req.file && req.file.path) {
      try { fs.unlinkSync(req.file.path); } catch (e) {}
    }
    res.status(500).json({ message: 'File upload failed' });
  }
});

app.use('/api/uploads', express.static(UPLOAD_DIR, {
  setHeaders: (res, filePath) => {
    const ext = path.extname(filePath).toLowerCase();
    if (ext === '.pdf') {
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', 'inline');
    }
  }
}));

app.delete('/api/upload/:filename', (req, res) => {
  try {
    const filename = req.params.filename;
    const filePath = path.join(UPLOAD_DIR, filename);
    
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      res.json({ message: 'File deleted successfully' });
    } else {
      res.status(404).json({ message: 'File not found' });
    }
  } catch (error) {
    console.error('Delete error:', error);
    res.status(500).json({ message: 'Failed to delete file' });
  }
});

app.get('/api/health', async (req, res) => {
  try {
    await db.query('SELECT 1');
    res.json({ status: 'ok', storage: 'postgresql', timestamp: new Date().toISOString() });
  } catch (e) {
    res.status(500).json({ status: 'error', storage: 'postgresql', error: e.message });
  }
});

app.get('/api/jobs', async (req, res) => {
  try {
    const result = await db.query(
      'SELECT id, title, ref, grade, vacancies, description, requirements, status, createdat FROM jobs WHERE status = $1 ORDER BY createdat DESC',
      ['active']
    );

    const jobs = result.rows.map(row => ({
      id: row.id,
      title: row.title,
      ref: row.ref,
      grade: row.grade,
      vacancies: row.vacancies,
      description: row.description,
      requirements: row.requirements,
      status: row.status,
      createdAt: row.createdat
    }));

    res.json(jobs);
  } catch (error) {
    console.error('Get jobs error:', error);
    res.status(500).json({ message: 'Failed to fetch jobs' });
  }
});

app.post('/api/applications', async (req, res) => {
  const client = await db.getClient();
  try {
    const { jobId, jobTitle, jobRef, formData } = req.body;

    if (!formData || !jobId || !jobTitle || !jobRef) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const jobIdValidation = validateInput(jobId, 'jobId');
    if (!jobIdValidation.valid) {
      return res.status(400).json({ message: 'Invalid job ID' });
    }

    if (typeof jobTitle !== 'string' || jobTitle.length > 200) {
      return res.status(400).json({ message: 'Invalid job title' });
    }

    if (typeof jobRef !== 'string' || !/^DHA\/[\w\/]+$/.test(jobRef)) {
      return res.status(400).json({ message: 'Invalid job reference' });
    }

    const idValidation = validateIdNumber(formData.idNo);
    if (!idValidation.valid) {
      return res.status(400).json({ message: idValidation.error });
    }

    const idNo = idValidation.idNo;

    await client.query('BEGIN');

    const existingApp = await client.query(
      'SELECT id, referencenumber, jobtitle FROM applications WHERE idno = $1',
      [idNo]
    );

    if (existingApp.rows.length > 0) {
      await client.query('ROLLBACK');
      return res.status(400).json({
        message: 'You have already submitted an application. Each ID number can only submit one application.',
        existingReference: existingApp.rows[0].referencenumber,
        existingJob: existingApp.rows[0].jobtitle
      });
    }

    const sanitizedTitle = sanitizeString(jobTitle);
    const sanitizedRef = sanitizeString(jobRef);
    
    const applicationId = uuidv4();
    const submittedAt = new Date().toISOString();
    const refPart = sanitizedRef.split('/').slice(1).join('/');
    const referenceNumber = `DHA/${refPart}/${applicationId.slice(-6).toUpperCase()}`;
    
    const safeFormData = sanitizeFormData(formData);
    const formDataJson = JSON.stringify(safeFormData);

    await client.query(
      `INSERT INTO applications (id, jobid, jobtitle, jobref, formdata, referencenumber, status, submittedat, idno) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
      [applicationId, jobId, jobTitle, jobRef, formDataJson, referenceNumber, 'submitted', submittedAt, idNo]
    );

    await client.query('COMMIT');

    res.status(201).json({
      message: 'Application submitted successfully!',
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

app.get('/api/track', async (req, res) => {
  try {
    const { idNo, refNo } = req.query;

    if (!idNo && !refNo) {
      return res.status(400).json({ message: 'ID number or Reference number is required' });
    }

    let query;
    let params;

    if (refNo) {
      query = 'SELECT id, jobid, jobtitle, jobref, referencenumber, status, submittedat, formdata FROM applications WHERE referencenumber = $1';
      params = [refNo.toUpperCase()];
    } else {
      const idValidation = validateIdNumber(idNo);
      if (!idValidation.valid) {
        return res.status(400).json({ message: idValidation.error });
      }
      query = 'SELECT id, jobid, jobtitle, jobref, referencenumber, status, submittedat, formdata FROM applications WHERE idno = $1 ORDER BY submittedat DESC';
      params = [idValidation.idNo];
    }

    const result = await db.query(query, params);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'No application found' });
    }

    const applications = result.rows.map(row => {
      const formData = row.formdata ? JSON.parse(row.formdata) : {};
      return {
        id: row.id,
        jobId: row.jobid,
        jobTitle: row.jobtitle,
        jobRef: row.jobref,
        referenceNumber: row.referencenumber,
        status: row.status,
        submittedAt: row.submittedat,
        firstName: formData.firstName,
        surname: formData.surname
      };
    });

    res.json({ applications });
  } catch (error) {
    console.error('Track error:', error);
    res.status(500).json({ message: 'Failed to track application' });
  }
});

function authenticateAdmin(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Unauthorized' });
  }
  const token = authHeader.split(' ')[1];
  if (!token || token.length < 10) {
    return res.status(401).json({ message: 'Invalid token' });
  }
  next();
}

app.get('/api/admin/all-applications', authenticateAdmin, async (req, res) => {
  try {
    const result = await db.query(
      'SELECT id, jobid, jobtitle, jobref, formdata, referencenumber, status, submittedat, idno, userid FROM applications ORDER BY submittedat DESC'
    );

    const applications = result.rows.map(row => {
      let formData = {};
      try {
        formData = typeof row.formdata === 'string' ? JSON.parse(row.formdata) : (row.formdata || {});
      } catch (e) {}
      
      return {
        id: row.id,
        jobId: row.jobid,
        jobTitle: row.jobtitle,
        jobRef: row.jobref,
        referenceNumber: row.referencenumber,
        status: row.status,
        submittedAt: row.submittedat,
        idNo: row.idno,
        formData,
        longlistStatus: row.longliststatus || 'pending',
        shortlistStatus: row.shortliststatus || 'pending',
        userId: row.userid
      };
    });

    res.json(applications);
  } catch (error) {
    console.error('Admin fetch error:', error);
    res.status(500).json({ message: 'Failed to fetch applications' });
  }
});

app.put('/api/admin/applications/:id/longlist', authenticateAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    if (!['pending', 'longlisted', 'not_longlisted'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    await db.query(
      'UPDATE applications SET longliststatus = $1, updatedat = $2 WHERE id = $3',
      [status, new Date().toISOString(), id]
    );
    
    res.json({ message: 'Longlist status updated' });
  } catch (error) {
    console.error('Longlist update error:', error);
    res.status(500).json({ message: 'Failed to update status' });
  }
});

app.put('/api/admin/applications/:id/shortlist', authenticateAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    if (!['pending', 'shortlisted', 'not_shortlisted'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    await db.query(
      'UPDATE applications SET shortliststatus = $1, updatedat = $2 WHERE id = $3',
      [status, new Date().toISOString(), id]
    );
    
    res.json({ message: 'Shortlist status updated' });
  } catch (error) {
    console.error('Shortlist update error:', error);
    res.status(500).json({ message: 'Failed to update status' });
  }
});

app.get('/api/admin/applications/:id/download', authenticateAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    res.status(200).json({ message: 'Download endpoint - implement file serving in production' });
  } catch (error) {
    console.error('Download error:', error);
    res.status(500).json({ message: 'Failed to download attachments' });
  }
});

app.get('/api/admin/applications/csv', async (req, res) => {
  try {
    const appsResult = await db.query(
      `SELECT a.*, u.email, u.firstname, u.surname, u.idno, u.phone, u.county, u.gender 
       FROM applications a 
       LEFT JOIN users u ON a.userid = u.id 
       ORDER BY a.submittedat DESC`
    );

    if (appsResult.rows.length === 0) {
      return res.status(404).json({ message: 'No applications found' });
    }

    const headers = [
      'Application ID', 'Reference Number', 'Job Title', 'Job Ref', 'Status', 'Submitted At',
      'ID Number', 'Phone', 'County', 'Gender',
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
  console.log(`  Database: ${process.env.DB_NAME}`);
  console.log(`========================================\n`);
});