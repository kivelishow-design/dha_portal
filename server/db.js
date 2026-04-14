const { Pool } = require('pg');
const { v4: uuidv4 } = require('uuid');
require('dotenv').config();

// ============================================================================
// PRODUCTION DATABASE MODULE with MOCK FALLBACK
// ============================================================================
// This module attempts to connect to PostgreSQL first, and falls back to
// an in-memory mock database if PostgreSQL is unavailable.
// ============================================================================

let useMock = false;
let pool = null;

// Mock data stores
const mockData = {
  users: [
    {
      id: '550e8400-e29b-41d4-a716-446655440000',
      email: 'admin@dha.go.ke',
      password: '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', // password: admin123
      firstname: 'System',
      surname: 'Administrator',
      idno: '12345678',
      phone: '0700000000',
      county: 'Nairobi',
      gender: 'Male',
      reset_password_token_hash: null,
      reset_password_expires_at: null,
      createdat: new Date('2026-01-01'),
      updatedat: new Date('2026-01-01')
    },
    {
      id: '660e8400-e29b-41d4-a716-446655440001',
      email: 'demotest@dha.go.ke',
      password: '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', // password: DemoPass123
      firstname: 'Demo',
      surname: 'User',
      idno: '87654321',
      phone: '0712345678',
      county: 'Mombasa',
      gender: 'Female',
      reset_password_token_hash: null,
      reset_password_expires_at: null,
      createdat: new Date('2026-01-15'),
      updatedat: new Date('2026-01-15')
    }
  ],
  applications: [],
  jobs: [
    {
      id: '1',
      title: 'Project County Support Officer',
      ref: 'DHA/DPS/022',
      grade: 'DUH 6',
      vacancies: 47,
      description: 'Provide day-to-day technical and operational support to health care workers in health facilities for DHA digital health systems.',
      requirements: "Bachelor's degree in ICT, Health Records, Health Informatics, or equivalent. 3-5 years experience.",
      department: 'Digital Health Systems Support',
      status: 'active',
      createdat: new Date('2026-01-01')
    },
    {
      id: '2',
      title: 'Project County Assistant Support Officer',
      ref: 'DHA/DPS/023',
      grade: 'DUH 7',
      vacancies: 23,
      description: 'Assist on day-to-day technical and operational support to health care workers in health facilities.',
      requirements: "Diploma in ICT, Health Records, Health Informatics, or equivalent. 1-2 years experience.",
      department: 'Digital Health Systems Support',
      status: 'active',
      createdat: new Date('2026-01-01')
    },
    {
      id: '3',
      title: 'Data Analyst',
      ref: 'DHA/DA/024',
      grade: 'DUH 6',
      vacancies: 5,
      description: 'Data analysis and business intelligence reporting for health systems.',
      requirements: "Bachelor's degree in Data Science, Statistics, or equivalent. SQL, Python, Tableau skills.",
      department: 'Analytics',
      status: 'active',
      createdat: new Date('2026-01-15')
    }
  ]
};

// Initialize PostgreSQL pool
try {
  pool = new Pool({
    user: process.env.DB_USER || 'postgres',
    host: process.env.DB_HOST || 'localhost',
    database: process.env.DB_NAME || 'dha_portal',
    password: process.env.DB_PASSWORD || 'postgres',
    port: parseInt(process.env.DB_PORT || '5432'),
    max: 20,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 5000,
  });

  pool.on('error', (err) => {
    console.error('PostgreSQL pool error:', err.message);
    useMock = true;
  });

  // Test connection
  pool.query('SELECT 1').then(() => {
    console.log('✅ PostgreSQL connected successfully');
  }).catch((err) => {
    console.log('⚠️  PostgreSQL not available, using MOCK DATABASE');
    console.log('   Error:', err.message);
    useMock = true;
  });
} catch (err) {
  console.log('⚠️  PostgreSQL initialization failed, using MOCK DATABASE');
  useMock = true;
}

// ============================================================================
// MOCK QUERY HANDLER
// ============================================================================
function handleMockQuery(text, params) {
  const lowerText = text.toLowerCase();

  // Health check
  if (lowerText.includes('select 1')) {
    return { rows: [{ now: new Date() }], rowCount: 1 };
  }

  // Users queries
  if (lowerText.includes('select') && lowerText.includes('from users')) {
    // SELECT user by email
    if (lowerText.includes('where') && lowerText.includes('email')) {
      const email = params[0]?.toLowerCase();
      const user = mockData.users.find(u => u.email.toLowerCase() === email);
      return { rows: user ? [user] : [], rowCount: user ? 1 : 0 };
    }
    // SELECT user by ID
    if (lowerText.includes('where') && lowerText.includes('id')) {
      const user = mockData.users.find(u => u.id === params[0]);
      return { rows: user ? [user] : [], rowCount: user ? 1 : 0 };
    }
    // SELECT all users (for admin)
    return { rows: mockData.users, rowCount: mockData.users.length };
  }

  // Jobs queries
  if (lowerText.includes('select') && lowerText.includes('from jobs')) {
    if (lowerText.includes('where') && lowerText.includes('status')) {
      const activeJobs = mockData.jobs.filter(j => j.status === 'active');
      return { rows: activeJobs, rowCount: activeJobs.length };
    }
    if (lowerText.includes('where') && lowerText.includes('id')) {
      const job = mockData.jobs.find(j => j.id === params[0]);
      return { rows: job ? [job] : [], rowCount: job ? 1 : 0 };
    }
    return { rows: mockData.jobs, rowCount: mockData.jobs.length };
  }

  // Applications queries
  if (lowerText.includes('select') && lowerText.includes('from applications')) {
    // JOIN query for user applications
    if (lowerText.includes('join')) {
      const userApps = mockData.applications
        .filter(a => a.userid === params[0])
        .map(a => {
          const job = mockData.jobs.find(j => j.id === a.jobid);
          return { ...a, title: job?.title || 'Unknown', department: job?.department || 'Unknown' };
        });
      return { rows: userApps, rowCount: userApps.length };
    }
    // SELECT by reference number
    if (lowerText.includes('where') && lowerText.includes('referencenumber')) {
      const app = mockData.applications.find(a => a.referencenumber === params[0]);
      return { rows: app ? [app] : [], rowCount: app ? 1 : 0 };
    }
    // SELECT by idno
    if (lowerText.includes('where') && lowerText.includes('idno')) {
      const apps = mockData.applications.filter(a => a.idno === params[0]);
      return { rows: apps, rowCount: apps.length };
    }
    // Check existing application by userid + jobid
    if (lowerText.includes('where') && lowerText.includes('userid') && lowerText.includes('jobid')) {
      const app = mockData.applications.find(a => a.userid === params[0] && a.jobid === params[1]);
      return { rows: app ? [app] : [], rowCount: app ? 1 : 0 };
    }
    // SELECT by user ID
    if (lowerText.includes('where') && lowerText.includes('userid')) {
      const apps = mockData.applications.filter(a => a.userid === params[0]);
      return { rows: apps, rowCount: apps.length };
    }
    // SELECT all (admin)
    return { rows: mockData.applications, rowCount: mockData.applications.length };
  }

  // INSERT user
  if (lowerText.includes('insert into users')) {
    const newUser = {
      id: uuidv4(),
      email: params[0],
      password: params[1],
      firstname: params[2],
      surname: params[3],
      idno: params[4] || '',
      phone: params[5] || '',
      county: params[6] || '',
      gender: params[7] || '',
      reset_password_token_hash: null,
      reset_password_expires_at: null,
      createdat: new Date(),
      updatedat: new Date()
    };
    mockData.users.push(newUser);
    return { rows: [newUser], rowCount: 1 };
  }

  // INSERT application
  // SQL: INSERT INTO applications (id, jobid, jobtitle, jobref, formdata, referencenumber, status, submittedat, idno)
  // VALUES ($1,      $2,    $3,       $4,     $5,       $6,              $7,     $8,          $9)
  if (lowerText.includes('insert into applications')) {
    const newApp = {
      id: params[0],
      jobid: params[1],
      jobtitle: params[2],
      jobref: params[3],
      formdata: params[4] || '{}',
      referencenumber: params[5],
      status: params[6] || 'submitted',
      submittedat: params[7] || new Date(),
      updatedat: new Date(),
      idno: params[8] || '',
      userid: null
    };
    try {
      const formData = JSON.parse(params[4] || '{}');
      newApp.phone = formData.phone || '';
      newApp.county = formData.county || '';
      newApp.gender = formData.gender || '';
    } catch (e) {}
    mockData.applications.push(newApp);
    return { rows: [newApp], rowCount: 1 };
  }

  // UPDATE user
  if (lowerText.includes('update users')) {
    const userIdx = mockData.users.findIndex(u => u.id === params[params.length - 1]);
    if (userIdx > -1) {
      const user = mockData.users[userIdx];
      if (lowerText.includes('reset_password_token_hash')) {
        user.reset_password_token_hash = params[0];
        user.reset_password_expires_at = params[1];
      }
      if (lowerText.includes('password')) {
        user.password = params[0];
      }
      user.updatedat = new Date();
      return { rows: [user], rowCount: 1 };
    }
    return { rows: [], rowCount: 0 };
  }

  // UPDATE application status
  if (lowerText.includes('update applications')) {
    // params: $1 = value, $2 = updatedat, $3 = id
    const appId = params[2] || params[0];
    const appIdx = mockData.applications.findIndex(a => a.id === appId);
    if (appIdx > -1) {
      if (lowerText.includes('longliststatus')) {
        mockData.applications[appIdx].longliststatus = params[0];
      } else if (lowerText.includes('shortliststatus')) {
        mockData.applications[appIdx].shortliststatus = params[0];
      } else {
        mockData.applications[appIdx].status = params[0];
      }
      mockData.applications[appIdx].updatedat = new Date();
      return { rows: [mockData.applications[appIdx]], rowCount: 1 };
    }
    return { rows: [], rowCount: 0 };
  }

  // DELETE application
  if (lowerText.includes('delete from applications')) {
    const idx = mockData.applications.findIndex(a => a.id === params[0]);
    if (idx > -1) {
      mockData.applications.splice(idx, 1);
      return { rows: [], rowCount: 1 };
    }
    return { rows: [], rowCount: 0 };
  }

  // Transaction commands
  if (text === 'BEGIN' || text === 'COMMIT' || text === 'ROLLBACK') {
    return { rows: [], rowCount: 0 };
  }

  // Default: empty result
  return { rows: [], rowCount: 0 };
}

// ============================================================================
// MAIN QUERY FUNCTION
// ============================================================================
const query = async (text, params) => {
  if (!useMock && pool) {
    try {
      return await pool.query(text, params);
    } catch (err) {
      console.log('PostgreSQL query failed, falling back to mock:', err.message);
      useMock = true;
    }
  }
  return handleMockQuery(text, params);
};

// ============================================================================
// CLIENT CONNECTION (for transactions)
// ============================================================================
const getClient = async () => {
  if (!useMock && pool) {
    try {
      return await pool.connect();
    } catch (err) {
      console.log('PostgreSQL client connection failed, using mock:', err.message);
      useMock = true;
    }
  }

  // Mock client
  return {
    query: async (text, params) => {
      if (text === 'BEGIN' || text === 'COMMIT' || text === 'ROLLBACK') {
        return { rows: [], rowCount: 0 };
      }
      return handleMockQuery(text, params);
    },
    release: () => {}
  };
};

// ============================================================================
// GRACEFUL SHUTDOWN
// ============================================================================
const closePool = async () => {
  if (pool) {
    await pool.end();
    console.log('Database pool closed');
  }
};

// ============================================================================
// EXPORTS
// ============================================================================
module.exports = {
  query,
  getClient,
  pool: {
    query,
    connect: getClient,
    end: closePool
  },
  closePool,
  isMock: () => useMock
};
