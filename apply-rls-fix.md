# Fix RLS Policy Violation Error

## Problem
Users getting "new row violates row-level security policy for table 'captures'" error when trying to save captures.

## Root Causes
1. Missing user profiles in the database
2. RLS policy functions not handling missing profiles gracefully
3. URL pattern mismatch between frontend and database policies

## Solution
Run the SQL fix in your Supabase SQL editor:

### Step 1: Apply the Database Fix
1. Go to your Supabase project dashboard
2. Navigate to SQL Editor
3. Copy and paste the contents of `fix-rls-issue.sql`
4. Click "Run" to execute the fix

### Step 2: Reload the Extension
1. Go to `chrome://extensions/`
2. Find your Text Vault extension
3. Click the reload button
4. Test capturing text again

## What the Fix Does
1. **Creates missing profiles** for existing users
2. **Updates RLS policies** to handle missing data gracefully
3. **Supports both ChatGPT URLs** (`chatgpt.com` and `chat.openai.com`)
4. **Ensures profile creation trigger** works for new users

## Testing
After applying the fix, test by:
1. Opening ChatGPT or any supported website
2. Selecting some text
3. Clicking the floating capture button
4. Saving a capture

The error should be resolved and captures should save successfully.