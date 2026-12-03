-- Production-grade schema migration for onehundred_spaces

-- Step 1: Add audit timestamps (if not already present)
-- These help track when records were created and modified
ALTER TABLE spaces ADD COLUMN created_at DATETIME DEFAULT CURRENT_TIMESTAMP NOT NULL;
ALTER TABLE spaces ADD COLUMN updated_at DATETIME DEFAULT CURRENT_TIMESTAMP NOT NULL;

-- Step 2: Add soft delete support (optional but recommended)
-- Allows recovering deleted/refunded spaces
ALTER TABLE spaces ADD COLUMN deleted_at DATETIME;

-- Step 3: Create indexes for frequently queried columns
-- Improves query performance for lookups
CREATE INDEX IF NOT EXISTS idx_spaces_status ON spaces(status);
CREATE INDEX IF NOT EXISTS idx_spaces_claimed_at ON spaces(claimed_at);
CREATE INDEX IF NOT EXISTS idx_spaces_dodo_payment_id ON spaces(dodo_payment_id);
CREATE INDEX IF NOT EXISTS idx_spaces_owner_email ON spaces(owner_email);

-- Step 4: Add unique constraint on payment IDs (if not already unique)
-- Prevents duplicate payment records
CREATE UNIQUE INDEX IF NOT EXISTS idx_spaces_dodo_payment_id_unique ON spaces(dodo_payment_id) WHERE dodo_payment_id IS NOT NULL;

-- Step 5: Create a view for active (non-deleted) spaces
-- Makes queries cleaner when filtering out soft-deleted records
CREATE VIEW IF NOT EXISTS active_spaces AS
SELECT * FROM spaces WHERE deleted_at IS NULL;

-- Step 6: Create a view for available spaces (for analytics)
CREATE VIEW IF NOT EXISTS available_spaces AS
SELECT * FROM spaces WHERE status = 'available' AND deleted_at IS NULL;

-- Step 7: Create audit log table (optional but highly recommended)
-- Track all changes to spaces for compliance and debugging
CREATE TABLE IF NOT EXISTS spaces_audit_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  space_id INTEGER NOT NULL,
  action TEXT NOT NULL CHECK(action IN ('created', 'updated', 'claimed', 'refunded', 'deleted')),
  old_values JSON,
  new_values JSON,
  changed_by TEXT,
  changed_at DATETIME DEFAULT CURRENT_TIMESTAMP NOT NULL,
  FOREIGN KEY (space_id) REFERENCES spaces(id)
);

CREATE INDEX IF NOT EXISTS idx_audit_log_space_id ON spaces_audit_log(space_id);
CREATE INDEX IF NOT EXISTS idx_audit_log_action ON spaces_audit_log(action);
