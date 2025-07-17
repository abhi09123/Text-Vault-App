/*
  # Add billing cycle support to profiles table

  1. Schema Changes
    - Add `billing_cycle` column to `profiles` table
    - Set default value to 'monthly' for existing users
    - Add check constraint to ensure valid values

  2. Data Migration
    - Update existing Pro users to have 'monthly' billing cycle
    - New users will default to 'monthly'
*/

-- Add billing_cycle column to profiles table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'billing_cycle'
  ) THEN
    ALTER TABLE profiles ADD COLUMN billing_cycle text DEFAULT 'monthly';
  END IF;
END $$;

-- Add check constraint to ensure valid billing cycle values
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints
    WHERE constraint_name = 'profiles_billing_cycle_check'
  ) THEN
    ALTER TABLE profiles ADD CONSTRAINT profiles_billing_cycle_check 
    CHECK (billing_cycle IN ('monthly', 'yearly'));
  END IF;
END $$;

-- Update existing users to have monthly billing cycle if null
UPDATE profiles 
SET billing_cycle = 'monthly' 
WHERE billing_cycle IS NULL;