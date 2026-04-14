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
    idno TEXT DEFAULT ''
);

-- Unique constraint: One application per ID number (no duplicate submissions)
ALTER TABLE applications ADD CONSTRAINT unique_idno UNIQUE (idno);

CREATE INDEX IF NOT EXISTS idx_applications_idno ON applications(idno);
CREATE INDEX IF NOT EXISTS idx_applications_jobid ON applications(jobid);
CREATE INDEX IF NOT EXISTS idx_applications_referencenumber ON applications(referencenumber);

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