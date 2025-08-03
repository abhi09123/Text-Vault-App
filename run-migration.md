# Running the Daily Limit Migration

To apply the new daily limit system, you need to run the migration in your Supabase SQL editor:

## Steps:

1. Go to your Supabase project dashboard
2. Navigate to the SQL Editor
3. Copy and paste the contents of `supabase/migrations/20250122000000_daily_limit_system.sql`
4. Execute the migration

## What this migration does:

- Adds `daily_messages_count` and `last_message_date` columns to the profiles table
- Updates triggers to track daily message counts instead of total counts
- Modifies RLS policies to enforce 2 messages per day limit for free users
- Resets all existing users to 0 daily messages for a clean start

## After running the migration:

- Free users will be limited to 2 messages per day (instead of 25 total)
- The limit resets every day at midnight
- Pro users remain unlimited
- The UI will show "X/2 today" instead of "X/25 messages"

## Testing:

1. Create a test free user account
2. Try to save 3 messages in one day
3. The 3rd message should be blocked with a daily limit error
4. Wait until the next day (or manually update `last_message_date` in the database)
5. The user should be able to save 2 more messages