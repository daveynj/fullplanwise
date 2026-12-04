-- Additive migration; no default, UPDATE, or historical backfill.
-- Apply to the selected development DB before starting the new server.
-- For managed production, the nullable column is carried by the schema diff.
-- For external production, apply this same statement through its normal manual
-- migration process before releasing code that selects/writes the column.
ALTER TABLE lessons ADD COLUMN IF NOT EXISTS content_modified_at timestamp;
