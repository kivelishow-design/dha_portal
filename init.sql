-- DHA Portal Database Initialization

CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    firstname VARCHAR(100) NOT NULL,
    surname VARCHAR(100) NOT NULL,
    idno VARCHAR(50) DEFAULT '',
    phone VARCHAR(50) DEFAULT '',
    county VARCHAR(100) DEFAULT '',
    gender VARCHAR(20) DEFAULT '',
    reset_password_token_hash VARCHAR(255),
    reset_password_expires_at BIGINT,
    createdat TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedat TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS applications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    userid UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    jobid VARCHAR(100) NOT NULL,
    jobtitle VARCHAR(255) NOT NULL,
    jobref VARCHAR(100) NOT NULL,
    formdata TEXT NOT NULL DEFAULT '{}',
    referencenumber VARCHAR(100) UNIQUE,
    status VARCHAR(50) DEFAULT 'submitted',
    submittedat TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedat TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_applications_userid ON applications(userid);
CREATE INDEX IF NOT EXISTS idx_applications_jobid ON applications(jobid);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- Grant permissions
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO dha_admin;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO dha_admin;
