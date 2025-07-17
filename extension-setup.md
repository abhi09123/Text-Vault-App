# Text Vault App - Setup Guide

## Quick Start

### 1. Install the Extension
1. Download or clone the extension files
2. Open Chrome and go to `chrome://extensions/`
3. Enable "Developer mode" (toggle in top right)
4. Click "Load unpacked" and select the extension folder
5. The extension icon will appear in your toolbar

### 2. Set Up Supabase

#### Create a Supabase Project
1. Go to [supabase.com](https://supabase.com) and create an account
2. Create a new project
3. Wait for the project to be ready (usually 1-2 minutes)

#### Configure Database
1. In your Supabase dashboard, go to the SQL Editor
2. Copy and paste the database schema from the README.md file
3. Click "Run" to create the database schema

#### Configure React Dashboard
1. Create a `.env` file in the root directory
2. Add your Supabase credentials:
   ```
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key-here
   ```

#### Configure Chrome Extension (Developer Only)
1. Go to Project Settings > API
2. Copy your "Project URL" and "anon public" key
3. Open `background.js` in your extension files
4. Replace the placeholder values:
   ```js
   this.supabaseUrl = 'https://your-actual-project-id.supabase.co';
   this.supabaseKey = 'your-actual-anon-key-here';
   ```
5. Save the file and reload the extension

**Important**: The React dashboard uses environment variables, but the Chrome extension requires hardcoded values in `background.js` since extensions don't support runtime environment variables.

### 3. User Experience - Create Account & Login
1. Users simply click the extension icon
2. Enter email and password in the popup
2. Click "Login" (this will create an account if it doesn't exist)
3. You should see a welcome message with your email

### 4. Users Start Capturing!
1. Go to any website
2. Select some text (optional)
3. Click the floating ✏️ button in the bottom-right
4. The widget will appear with your selected text pre-filled
5. Add tags if desired (comma-separated)
6. Click "Save Capture"

## Troubleshooting

### Common Issues

**Extension not appearing:**
- Make sure Developer mode is enabled
- Check that you selected the correct folder
- Refresh the extensions page

**Can't login:**
- Verify your Supabase URL and key are correct
- Check that the database schema was created successfully
- Ensure your Supabase project is active
- Make sure the credentials are properly hardcoded in `background.js`

**Widget not showing:**
- The widget appears as a floating ✏️ button in the bottom-right
- Try refreshing the page
- Check browser console for any errors

**Saves not working:**
- Make sure you're logged in
- Check your hardcoded Supabase credentials in `background.js`
- Verify the database schema is correct

### Development Tips

**Testing the Extension:**
1. Make changes to the code
2. Go to `chrome://extensions/`
3. Click the refresh icon on your extension
4. Test the changes

**Debugging:**
- Open Chrome DevTools (F12)
- Check the Console tab for any errors
- Use the Network tab to monitor API calls

**Database Issues:**
- Check the Supabase logs in your dashboard
- Verify RLS policies are working correctly
- Test API calls in the Supabase API docs

## Advanced Configuration

### Developer Setup

**Setting up your Supabase credentials:**
1. Create your Supabase project
2. Get your Project URL and Anon Key from Settings > API
3. Update `background.js` with your actual credentials:
   ```js
   this.supabaseUrl = 'https://your-project-id.supabase.co';
   this.supabaseKey = 'your-anon-key-here';
   ```

**Customizing the database schema:**

1. Modify `supabase-schema.sql` as needed
2. Update the API calls in `background.js`
3. Adjust the popup interface in `popup.js`

### Authentication Options

The extension supports:
- Email/password authentication
- User registration and login
- Secure session management
- No configuration required from end users

### Security Best Practices

1. **Protect your credentials** - Consider using environment variables for production
2. **Use RLS policies** to protect user data
3. **Validate all inputs** before saving
4. **Use HTTPS** for all API calls

## Features Overview

### Content Script Features
- Shadow DOM isolation
- Text selection detection
- Beautiful floating widget
- Non-intrusive design

### Background Script Features
- Supabase authentication
- Secure API calls
- Session management
- Error handling

### Popup Features
- Configuration management
- User dashboard
- Capture management
- Beautiful UI

## Browser Compatibility

✅ **Supported:**
- Chrome 88+
- Edge 88+
- Any Chromium-based browser

❌ **Not Supported:**
- Firefox (different extension format)
- Safari (different extension format)
- Internet Explorer

## Performance Tips

1. **Minimize API calls** by batching operations
2. **Use efficient queries** with proper indexing
3. **Cache data** where appropriate
4. **Optimize widget rendering** for smooth performance

## Privacy & Security

- All data is stored in your private Supabase database
- No data is sent to third parties
- User authentication is required for all operations
- Row Level Security ensures data isolation

---

**Need Help?**
- Check the GitHub issues page
- Review the browser console for errors
- Verify your Supabase setup
- Test with a simple website first