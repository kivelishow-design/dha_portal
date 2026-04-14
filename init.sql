-- DHA Portal Database Initialization

-- Jobs table
CREATE TABLE IF NOT EXISTS jobs (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    ref TEXT NOT NULL,
    grade TEXT NOT NULL,
    vacancies INTEGER DEFAULT 0,
    description TEXT,
    requirements TEXT,
    status TEXT DEFAULT 'active',
    createdat TEXT DEFAULT CURRENT_TIMESTAMP
);

-- Insert job listings
INSERT INTO jobs (id, title, ref, grade, vacancies, description, requirements, status) VALUES
('1', 'Project County Support Officer', 'DHA/DPS/022', 'DUH 47', 'Provide day-to-day technical and operational support to health care workers in health facilities for DHA digital health systems (Provider portal and HMIS). Supporting SHA registration and related workflows. Conduct review meetings with the CHRIO and ICT Officers. Conduct user on job training, mentorships, and refresher sessions for health workers at facility level. Conduct supportive supervision of the health facilities.', 'Bachelor''s degree in any of the following disciplines: Information Communication Technology, Health Records and Information Management, Health Informatics, Health Information Systems or equivalent from a recognized institution. 3-5 years of relevant working experience. Membership to the relevant professional body is an added advantage.', 'active'),
('2', 'Project County Assistant Support Officer', 'DHA/DPS/023', 'DUH 7', 'Assist on day-to-day technical and operational support to health care workers in health facilities for DHA digital health systems (Provider portal and HMIS). Undertaking SHA registration and related workflows. Supporting the preparation of review meetings with the CHRIO and ICT Officers. Conduct user on job training, mentorships, and refresher sessions for health workers at facility level.', 'Diploma in any of the following disciplines: Information Communication Technology, Health Records and Information Management, Health Informatics, Health Information Systems or equivalent from a recognized institution. 3-5 years of relevant working experience. Membership to the relevant professional body is an added advantage.', 'active');

-- Applications table
CREATE TABLE IF NOT EXISTS applications (
    id TEXT PRIMARY KEY,
    jobid TEXT NOT NULL,
    jobtitle TEXT NOT NULL,
    jobref TEXT NOT NULL,
    formdata TEXT NOT NULL DEFAULT '{}',
    referencenumber VARCHAR(100),
    status TEXT DEFAULT 'submitted',
    submittedat TEXT DEFAULT '',
    updatedat TEXT DEFAULT '',
    idno TEXT DEFAULT ''
);

-- Unique constraint: Same ID can apply for DIFFERENT jobs, but NOT same job twice
ALTER TABLE applications ADD CONSTRAINT unique_idno_jobid UNIQUE (idno, jobid);

CREATE INDEX IF NOT EXISTS idx_applications_idno ON applications(idno);
CREATE INDEX IF NOT EXISTS idx_applications_jobid ON applications(jobid);
CREATE INDEX IF NOT EXISTS idx_applications_referencenumber ON applications(referencenumber);

-- Users table (kept for compatibility)
CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    firstname TEXT NOT NULL,
    surname TEXT NOT NULL,
    idno TEXT DEFAULT '',
    phone TEXT DEFAULT '',
    county TEXT DEFAULT '',
    gender TEXT DEFAULT '',
    createdat TEXT DEFAULT '',
    updatedat TEXT DEFAULT ''
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);