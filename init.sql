-- DHA Portal Database Initialization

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
    idno TEXT DEFAULT '',
    userid TEXT DEFAULT '',
    longliststatus TEXT DEFAULT 'pending',
    shortliststatus TEXT DEFAULT 'pending'
);

-- Unique constraint: One application per ID number (no duplicate submissions)
ALTER TABLE applications ADD CONSTRAINT unique_idno UNIQUE (idno);

CREATE INDEX IF NOT EXISTS idx_applications_idno ON applications(idno);
CREATE INDEX IF NOT EXISTS idx_applications_jobid ON applications(jobid);
CREATE INDEX IF NOT EXISTS idx_applications_referencenumber ON applications(referencenumber);
CREATE INDEX IF NOT EXISTS idx_applications_longliststatus ON applications(longliststatus);
CREATE INDEX IF NOT EXISTS idx_applications_shortliststatus ON applications(shortliststatus);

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

CREATE TABLE IF NOT EXISTS jobs (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    ref TEXT NOT NULL,
    grade TEXT DEFAULT '',
    vacancies INTEGER DEFAULT 0,
    description TEXT DEFAULT '',
    requirements TEXT DEFAULT '',
    status TEXT DEFAULT 'active',
    department TEXT DEFAULT '',
    location TEXT DEFAULT '',
    jobtype TEXT DEFAULT '',
    salary TEXT DEFAULT '',
    closingdate TEXT DEFAULT '',
    duties TEXT DEFAULT '',
    createdat TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_jobs_status ON jobs(status);
CREATE INDEX IF NOT EXISTS idx_jobs_ref ON jobs(ref);

-- Insert default admin user (password: admin123)
INSERT INTO users (id, email, password, firstname, surname, createdat)
VALUES ('admin-001', 'admin@dha.go.ke', '$2a$10$rQnM1KlX5VZQHGz0L5q.yOF5JgqN0vZqU1Y7Wq8X3J9Z8H6K5L4M', 'System', 'Admin', CURRENT_TIMESTAMP)
ON CONFLICT (email) DO NOTHING;

-- Insert sample jobs
INSERT INTO jobs (id, title, ref, grade, vacancies, description, requirements, status, department, location, jobtype, salary, closingdate, duties, createdat)
VALUES 
('job-001', 'Project County Support Officer', 'DHA/DPS/022', 'DUH 6', 47, 
 'Provide day-to-day technical and operational support to health care workers in health facilities for DHA digital health systems.',
 '{"Bachelor''s degree in ICT, Health Records, Health Informatics or equivalent","3-5 years relevant experience","Professional membership is an added advantage"}',
 'active', 'Digital Health Systems Support', 'Digital Health Agency/County', '2-Year Contract (Renewable)', 'Competitive Package', 'To Be Confirmed',
 '{"Provide day-to-day technical support","Conduct user training","Support SHA registration","Monitor system usage","Prepare reports"}',
 CURRENT_TIMESTAMP)
ON CONFLICT DO NOTHING;

INSERT INTO jobs (id, title, ref, grade, vacancies, description, requirements, status, department, location, jobtype, salary, closingdate, duties, createdat)
VALUES 
('job-002', 'Project County Assistant Support Officer', 'DHA/DPS/023', 'DUH 7', 23,
 'Assist on day-to-day technical and operational support to health care workers in health facilities for DHA digital health systems.',
 '{"Diploma in ICT, Health Records, Health Informatics or equivalent","3-5 years relevant experience","Professional membership is an added advantage"}',
 'active', 'Digital Health Systems Support', 'Digital Health Agency/County/Facilities', '2-Year Contract (Renewable)', 'Competitive Package', 'To Be Confirmed',
 '{"Assist in technical support","Conduct user training","Maintain data quality","Prepare reports","Support SHA registration"}',
 CURRENT_TIMESTAMP)
ON CONFLICT DO NOTHING;
