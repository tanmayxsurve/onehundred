-- Reset all spaces to available status for production
-- This clears all dummy data while keeping the space structure intact

UPDATE spaces SET
  status = 'available',
  owner_name = NULL,
  owner_link = NULL,
  owner_description = NULL,
  owner_icon = NULL,
  dodo_payment_id = NULL,
  dodo_session_id = NULL,
  owner_email = NULL,
  claimed_at = NULL;
