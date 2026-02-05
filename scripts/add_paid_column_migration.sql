-- Migration: Add paid column to payments table
-- Run this in your Supabase SQL editor to update existing database

ALTER TABLE payments
ADD COLUMN IF NOT EXISTS paid BOOLEAN DEFAULT false;

-- Update existing records to mark them as paid (optional, based on your needs)
-- UPDATE payments SET paid = true WHERE payment_date IS NOT NULL;
