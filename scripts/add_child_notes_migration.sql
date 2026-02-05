-- Migration: Add notes column to children table
-- Run this in your Supabase SQL editor to update existing database

ALTER TABLE children
ADD COLUMN IF NOT EXISTS notes TEXT;
