# Text Vault App - Chrome Extension

A powerful Chrome extension that allows users to capture and save text from any website using a beautiful floating widget. All captures are stored in your personal Supabase database.

## 🚀 Features

- **Universal Text Capture**: Works on any website including ChatGPT, Twitter, GitHub, and more
- **Floating Widget**: Beautiful, non-intrusive Shadow DOM widget that doesn't interfere with websites
- **Smart Text Selection**: Automatically pre-fills selected text when opening the widget
- **Tagging System**: Organize captures with custom tags
- **Supabase Integration**: Secure cloud storage with user authentication
- **Beautiful UI**: Modern, production-ready design with smooth animations
- **Responsive Design**: Works perfectly on all screen sizes

## 📦 Installation

### Development Setup

1. Clone this repository
2. Open Chrome and go to `chrome://extensions/`
3. Enable "Developer mode" in the top right
4. Click "Load unpacked" and select the extension directory
5. The extension will appear in your Chrome toolbar

### Supabase Setup

1. Create a new project at [Supabase](https://supabase.com)
2. In the SQL editor, run the database schema from `supabase/migrations/`
3. Get your Supabase URL and anon key from Project Settings > API
4. Create a `.env` file in the root directory with your credentials:
   ```
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key-here
   ```
5. For the Chrome extension, update `background.js` with your actual Supabase credentials:
   ```js
   this.supabaseUrl = 'https://your-project-id.supabase.co';
   this.supabaseKey = 'your-anon-key-here';
   ```

**Note**: The React dashboard uses environment variables for configuration, while the Chrome extension requires hardcoded values in `background.js` since extensions don't support runtime environment variables.

#### Database Schema

Run this in your Supabase SQL editor:

```sql
-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create users table (extends Supabase auth.users)
CREATE TABLE IF NOT EXISTS users (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Create folders table
CREATE TABLE IF NOT EXISTS folders (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, name)
);

-- Create captures table
CREATE TABLE IF NOT EXISTS captures (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  source_url TEXT,
  folder_id UUID REFERENCES folders(id) ON DELETE SET NULL,
  tags TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_folders_user_id ON folders(user_id);
CREATE INDEX IF NOT EXISTS idx_folders_created_at ON folders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_captures_user_id ON captures(user_id);
CREATE INDEX IF NOT EXISTS idx_captures_folder_id ON captures(folder_id);
CREATE INDEX IF NOT EXISTS idx_captures_created_at ON captures(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_captures_tags ON captures USING gin(tags);

-- Enable Row Level Security
ALTER TABLE captures ENABLE ROW LEVEL SECURITY;
ALTER TABLE folders ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for captures
CREATE POLICY "Users can view own captures" ON captures
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own captures" ON captures
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own captures" ON captures
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own captures" ON captures
  FOR DELETE USING (auth.uid() = user_id);

-- Create RLS policies for folders
CREATE POLICY "Users can view own folders" ON folders
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own folders" ON folders
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own folders" ON folders
  FOR UPDATE TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own folders" ON folders
  FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers to automatically update updated_at
CREATE TRIGGER update_folders_updated_at BEFORE UPDATE ON folders
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_captures_updated_at BEFORE UPDATE ON captures
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
```


## 🎯 Usage

1. **Login**: Users simply create an account or login with their credentials
2. **Capture**: 
   - Click the floating ✏️ button on any website
   - Select text and the widget will auto-fill it
   - Or manually type/paste text
   - Add tags for organization
   - Click "Save Capture"
3. **Manage**: View and delete captures from the extension popup

## 🛠 Technical Details

### Architecture

- **Manifest V3**: Uses the latest Chrome extension architecture
- **Shadow DOM**: Isolates the widget from host website styles
- **Content Script**: Injected into all web pages for universal access
- **Background Service Worker**: Handles Supabase API calls and authentication
- **Popup Interface**: Beautiful dashboard for managing captures

### Security

- Row Level Security (RLS) enabled on all database tables
- JWT-based authentication via Supabase
- Hardcoded API credentials (developer configured)
- No sensitive data exposed to content scripts

### Performance

- Lightweight and fast
- Minimal impact on website performance
- Efficient Shadow DOM implementation
- Optimized API calls and caching

## 🔧 Development

### File Structure

```
├── manifest.json          # Extension manifest
├── content.js             # Content script with floating widget
├── background.js          # Service worker for API calls
├── popup.html            # Extension popup interface
├── popup.js              # Popup functionality
└── README.md             # This file
```

### Key Components

1. **Content Script**: Creates the floating widget using Shadow DOM
2. **Background Script**: Handles Supabase authentication and API calls
3. **Popup**: Provides configuration and capture management interface

## 🎨 Design Features

- **Modern UI**: Clean, professional design with gradients and shadows
- **Smooth Animations**: Subtle transitions and hover effects
- **Responsive Layout**: Works on all screen sizes
- **Accessibility**: Proper focus management and keyboard navigation
- **Dark Mode Ready**: Designed to work with various website themes

## 📱 Browser Support

- Chrome 88+
- Edge 88+
- Any Chromium-based browser with Manifest V3 support

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details

## 🆘 Support

For issues and questions:
1. Check the GitHub issues page
2. Create a new issue with detailed information
3. Include browser version and error messages

## 🔮 Future Features

- Export captures to various formats (CSV, JSON, Markdown)
- Advanced search and filtering
- Capture categories and folders
- Keyboard shortcuts
- Bulk operations
- Collaboration features
- Mobile app companion

---

**Made with ❤️ for productivity enthusiasts**