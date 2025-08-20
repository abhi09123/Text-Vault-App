-- Add Paddle-specific fields to profiles table
ALTER TABLE profiles 
ADD COLUMN IF NOT EXISTS paddle_subscription_id TEXT,
ADD COLUMN IF NOT EXISTS paddle_customer_id TEXT;

-- Remove old payment gateway fields (optional cleanup)
-- ALTER TABLE profiles DROP COLUMN IF EXISTS payu_sub_id;
-- ALTER TABLE profiles DROP COLUMN IF EXISTS razorpay_subscription_id;

-- Update existing indexes if needed
CREATE INDEX IF NOT EXISTS idx_profiles_paddle_subscription_id ON profiles(paddle_subscription_id);
CREATE INDEX IF NOT EXISTS idx_profiles_paddle_customer_id ON profiles(paddle_customer_id);