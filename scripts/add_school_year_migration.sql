-- Add school_year column to children table
ALTER TABLE children ADD COLUMN IF NOT EXISTS school_year TEXT NOT NULL DEFAULT '2025-2026';

-- Create index for faster queries by school year
CREATE INDEX IF NOT EXISTS idx_children_school_year ON children(school_year);
