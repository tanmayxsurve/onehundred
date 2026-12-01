-- Add Dodo Payments fields to spaces table
ALTER TABLE spaces ADD COLUMN dodo_payment_id TEXT;
ALTER TABLE spaces ADD COLUMN dodo_session_id TEXT;
ALTER TABLE spaces ADD COLUMN owner_email TEXT;

-- Create index for faster payment lookups
CREATE INDEX IF NOT EXISTS idx_spaces_payment_id ON spaces(dodo_payment_id);
CREATE INDEX IF NOT EXISTS idx_spaces_session_id ON spaces(dodo_session_id);
