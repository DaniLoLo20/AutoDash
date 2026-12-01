-- AutoDash - PostgreSQL Initialization Script
-- Runs once when the container is first created

-- Enable extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- Create additional schemas
CREATE SCHEMA IF NOT EXISTS audit;

-- Audit log table
CREATE TABLE IF NOT EXISTS audit.audit_log (
  id        BIGSERIAL PRIMARY KEY,
  table_name TEXT NOT NULL,
  operation  TEXT NOT NULL,
  old_data   JSONB,
  new_data   JSONB,
  changed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_audit_log_table ON audit.audit_log(table_name);
CREATE INDEX IF NOT EXISTS idx_audit_log_changed_at ON audit.audit_log(changed_at);

-- Grant schemas to app user
GRANT ALL ON SCHEMA public TO autodash_user;
GRANT ALL ON SCHEMA audit  TO autodash_user;
GRANT ALL ON ALL TABLES IN SCHEMA audit TO autodash_user;
GRANT ALL ON ALL SEQUENCES IN SCHEMA audit TO autodash_user;
