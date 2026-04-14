-- DHA Portal Database Initialization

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
    reset_password_token_hash TEXT,
    reset_password_expires_at BIGINT,
    temp_password VARCHAR(255),
    temp_password_expires_at BIGINT,
    must_change_password BOOLEAN DEFAULT FALSE,
    createdat TEXT DEFAULT '',
    updatedat TEXT DEFAULT ''
);

CREATE TABLE IF NOT EXISTS applications (
    id TEXT PRIMARY KEY,
    userid TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    jobid TEXT NOT NULL,
    jobtitle TEXT NOT NULL,
    jobref TEXT NOT NULL,
    formdata TEXT NOT NULL DEFAULT '{}',
    idno TEXT DEFAULT '',
    cv_file BYTEA,
    id_file BYTEA,
    cover_letter_file BYTEA,
    certificates BYTEA,
    disability_cert BYTEA,
    referencenumber VARCHAR(100),
    status TEXT DEFAULT 'submitted',
    submittedat TEXT DEFAULT '',
    updatedat TEXT DEFAULT ''
);

CREATE TABLE IF NOT EXISTS email_logs (
    id SERIAL PRIMARY KEY,
    application_id TEXT,
    email_type TEXT,
    recipient TEXT,
    status TEXT,
    error_message TEXT,
    sent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_applications_userid ON applications(userid);
CREATE INDEX IF NOT EXISTS idx_applications_jobid ON applications(jobid);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE UNIQUE INDEX IF NOT EXISTS idx_users_email_lower ON users(LOWER(email));
CREATE UNIQUE INDEX IF NOT EXISTS idx_applications_user_job ON applications(userid, jobid);
CREATE INDEX IF NOT EXISTS idx_applications_idno ON applications(idno);
