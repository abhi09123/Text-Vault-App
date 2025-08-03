# Text Vault App - Complete Support Documentation
*For AI Support Agent Training*

## Table of Contents
1. [Product Overview](#product-overview)
2. [Installation Guide](#installation-guide)
3. [Pricing & Plans](#pricing--plans)
4. [Features & Functions](#features--functions)
5. [User Tutorials](#user-tutorials)
6. [Troubleshooting](#troubleshooting)
7. [Technical Support](#technical-support)

---

## Product Overview

### What is Text Vault App?
Text Vault is a Chrome extension and web application that allows users to capture and save text from any website using a floating widget. All captures are stored securely in a personal Supabase database with user authentication.

### Key Benefits
- **Universal Text Capture**: Works on any website including ChatGPT, Twitter, GitHub
- **Smart Organization**: Folders, tags, and powerful search capabilities
- **OCR Technology**: Extract text from images (mobile camera + desktop upload)
- **Secure Storage**: Personal cloud database with encryption
- **Cross-Platform**: Chrome extension + PWA web app

### Target Users
- Researchers and students
- Content creators and writers
- ChatGPT power users
- Anyone who needs to organize web content

---

## Installation Guide

### Chrome Extension Installation

#### Method 1: Chrome Web Store (Recommended)
1. Visit Chrome Web Store
2. Search for "Text Vault"
3. Click "Add to Chrome"
4. Click "Add Extension" in popup
5. Extension icon appears in toolbar

#### Method 2: Developer Mode (For Testing)
1. Download extension files
2. Open Chrome → `chrome://extensions/`
3. Enable "Developer mode" (top right)
4. Click "Load unpacked"
5. Select extension directory
6. Extension loads in toolbar

### PWA (Progressive Web App) Installation

#### Desktop Installation
1. Visit the web app URL
2. Look for install prompt in address bar
3. Click "Install" button
4. App installs as desktop application
5. Access from desktop shortcut

#### Mobile Installation
1. Open web app in mobile browser
2. Tap browser menu (3 dots)
3. Select "Add to Home Screen" or "Install App"
4. Confirm installation
5. App icon appears on home screen

### Account Setup
1. Click extension icon or open web app
2. Click "Sign Up" for new account
3. Enter email and password
4. Verify email (if required)
5. Start using the app

---

## Pricing & Plans

### Free Plan
- **Price**: $0/month
- **Text Captures**: 2 per day
- **Source Restriction**: ChatGPT only
- **OCR Extractions**: 2 per day
- **Features**: Basic dashboard, personal storage
- **Limitations**: No folders, no tags, no advanced search

### Pro Plan
- **Price**: $3/month or $15/year (58% savings)
- **Text Captures**: Unlimited
- **Source Restriction**: Any website
- **OCR Extractions**: 300 per month
- **Features**: 
  - Unlimited captures from any website
  - 2-level folder organization (Main Folders + Subfolders)
  - Advanced search and filtering
  - Date range filtering
  - Export capabilities (PDF, Text, JSON)
  - Mobile OCR (camera)
  - Desktop OCR (upload/paste)

### Trial Options
- **7-Day Free Trial**: Full Pro features
- **One-time per user**: Cannot repeat trial
- **Auto-expires**: Returns to Free plan after 7 days

### Payment & Billing
- **Payment Methods**: Credit card, PayPal
- **Billing Cycles**: Monthly or yearly
- **Currency**: Automatically detects user location
- **Refunds**: Contact support for refund requests

---

## Features & Functions

### Text Capture System

#### How It Works
1. **Floating Widget**: Appears on all websites as a small ✏️ button
2. **Smart Selection**: Auto-fills selected text when opened
3. **Manual Entry**: Type or paste text directly
4. **Tagging**: Add custom tags for organization (Pro only)
5. **Save**: One-click save to personal dashboard

#### Supported Websites
- **Free Plan**: ChatGPT only
- **Pro Plan**: Any website (Twitter, GitHub, news sites, etc.)

### OCR (Optical Character Recognition)

#### Mobile OCR
- **Access**: Green camera button (mobile only)
- **Function**: Take photo → Extract text → Save automatically
- **Free Users**: 2 total extractions (lifetime limit)
- **Pro Users**: 300 monthly extractions
- **Supported Formats**: JPG, PNG, WebP
- **Use Cases**: Documents, screenshots, handwritten notes

#### Desktop OCR
- **Access**: Orange upload button (desktop only)
- **Methods**:
  - File upload (browse images)
  - Drag & drop images
  - Paste screenshots (Ctrl+V)
- **Free Users**: Button visible with Pro badge, shows upgrade prompt
- **Pro Users**: 300 monthly extractions
- **Supported Formats**: JPG, PNG, WebP
- **Use Cases**: Screenshots, scanned documents, image files

### Organization Features (Pro Only)

#### Folders & Subfolders System

**Folder Hierarchy (2 Levels Only):**
- **Main Folders**: Top-level organization categories
- **Subfolders**: One level of nesting under main folders
- **Structure Example**: 
  ```
  📁 Work
    📁 Projects
    📁 Meetings
    📁 Research
  📁 Personal
    📁 Learning
    📁 Notes
    📁 Ideas
  ```

**Folder Operations:**
- **Create Main Folder**: Click "+" next to "Folders" in sidebar
- **Create Subfolder**: Click "+" next to existing main folder
- **Navigate**: Click folder names to view captures
- **Assign**: Select folder from dropdown when editing captures
- **View**: Click folder to filter captures
- **Manage**: Rename or delete folders from sidebar

**Assigning Captures to Folders:**
1. **View capture** by clicking on it
2. **Click Edit** button in capture modal
3. **Select folder** from dropdown in "Folder" field
4. **Save changes** to assign capture to folder
5. **No drag & drop** - only dropdown selection

#### Tags
- **Add**: Comma-separated tags during capture
- **Filter**: Search by specific tags
- **Manage**: View all tags, filter combinations
- **Auto-tags**: OCR captures auto-tagged with "ocr"

#### Search & Filtering
- **Text Search**: Search through titles and content
- **Tag Filtering**: Filter by specific tags
- **Date Range**: Filter by creation date
- **Folder Filtering**: View captures in specific folders
- **Combined Filters**: Use multiple filters together

### Export Capabilities (Pro Only)
- **Text Export**: Plain text file download
- **PDF Export**: Formatted PDF with styling
- **JSON Export**: Structured data export
- **Bulk Export**: Export multiple captures

### Sharing Features
- **Public Links**: Make captures publicly accessible
- **Share Modal**: Generate shareable URLs
- **Privacy Control**: Toggle public/private status

---

## User Tutorials

### Tutorial 1: First Time Setup

#### Step 1: Install Extension
1. Go to Chrome Web Store
2. Search "Text Vault"
3. Click "Add to Chrome"
4. Confirm installation

#### Step 2: Create Account
1. Click extension icon in toolbar
2. Click "Sign Up"
3. Enter email and password
4. Verify email if prompted
5. Login automatically

#### Step 3: First Capture
1. Go to ChatGPT or any website (Pro)
2. Select some text
3. Click floating ✏️ button
4. Text auto-fills in widget
5. Add title and tags (Pro)
6. Click "Save Capture"
7. View in dashboard

### Tutorial 2: Using OCR Features

#### Mobile OCR Tutorial
1. Open Text Vault on mobile
2. Login to your account
3. Click green camera button
4. Allow camera permissions
5. Take photo of text document
6. Wait for processing (shows progress)
7. Text automatically saves to dashboard
8. View extracted text in captures

#### Desktop OCR Tutorial
1. Open Text Vault on desktop
2. Login to your account
3. Click orange "Upload Image" button
4. Choose method:
   - **Upload**: Click "Browse Images"
   - **Drag & Drop**: Drag image to modal
   - **Paste**: Press Ctrl+V with screenshot copied
5. Wait for text extraction
6. Text automatically saves to dashboard

### Tutorial 3: Organization (Pro Users)

#### Creating Folders & Subfolders

**Creating Main Folders:**
1. Go to dashboard
2. Click "+" next to "Folders" in sidebar
3. Enter folder name (e.g., "Research")
4. Press Enter to create
5. Folder appears in sidebar

**Creating Subfolders:**
1. Click "+" next to existing main folder
2. Enter subfolder name (e.g., "AI Research")
3. Press Enter to create
4. Subfolder appears nested under main folder
5. Only one level of nesting allowed

**Assigning Captures to Folders:**
1. **Click on any capture** to view it
2. **Click "Edit" button** in the capture modal
3. **Find "Folder" field** in the edit form
4. **Click dropdown menu** to see folder options:
   - No Folder
   - Main Folder 1
     - Subfolder A
     - Subfolder B
   - Main Folder 2
     - Subfolder C
5. **Select desired folder** from dropdown
6. **Click "Save"** to assign capture to folder
7. **View organized captures** by clicking folder in sidebar

#### Adding Tags
1. Create new capture or edit existing
2. In tags field, enter comma-separated tags
3. Example: "research, important, project1"
4. Save capture
5. Use tag filter to find tagged captures

#### Using Search & Filters
1. **Text Search**: Type in search box
2. **Tag Filter**: Select tag from dropdown
3. **Date Filter**: Set start/end dates
4. **Folder Filter**: Click folder in sidebar
5. **Clear Filters**: Click "Clear" buttons

### Tutorial 4: Upgrading to Pro

#### Starting Free Trial
1. Login to free account
2. Look for "Start 7-Day Free Trial" button
3. Click to activate trial
4. Enjoy Pro features for 7 days
5. Upgrade before trial expires

#### Upgrading to Pro
1. Click "Upgrade to Pro" anywhere in app
2. Go to pricing page
3. Choose monthly ($3) or yearly ($15)
4. Enter payment information
5. Confirm purchase
6. Pro features activate immediately

### Tutorial 5: PWA Installation

#### Desktop PWA
1. Visit Text Vault web app
2. Look for install icon in address bar
3. Click "Install Text Vault"
4. App installs as desktop application
5. Access from Start menu or desktop

#### Mobile PWA
1. Open Text Vault in mobile browser
2. Tap browser menu (⋮)
3. Select "Add to Home Screen"
4. Confirm installation
5. App icon appears on home screen
6. Launches directly to dashboard

---

## Troubleshooting

### Common Issues & Solutions

#### Installation Problems

**Issue**: Extension not appearing in toolbar
**Solution**: 
1. Check `chrome://extensions/`
2. Ensure extension is enabled
3. Pin extension to toolbar
4. Refresh browser

**Issue**: PWA won't install
**Solution**:
1. Clear browser cache
2. Check internet connection
3. Try different browser
4. Ensure HTTPS connection

#### Login & Authentication

**Issue**: "Session expired" error
**Solution**:
1. Clear browser cache and cookies
2. Logout and login again
3. Check internet connection
4. Contact support if persists

**Issue**: Can't create account
**Solution**:
1. Check email format is valid
2. Ensure password meets requirements
3. Check spam folder for verification email
4. Try different email address

#### Capture Issues

**Issue**: Floating widget not appearing
**Solution**:
1. Refresh the webpage
2. Check if extension is enabled
3. Try different website
4. Disable other extensions temporarily

**Issue**: "RLS policy violation" error
**Solution**:
1. Logout and login again
2. Clear browser data
3. Contact support for database fix
4. Try creating capture manually

#### OCR Problems

**Issue**: OCR not extracting text
**Solution**:
1. Ensure image has clear, readable text
2. Try better lighting for photos
3. Use higher resolution images
4. Check OCR limits (2/day free, 300/month Pro)

**Issue**: OCR limit reached
**Solution**:
- **Free users (mobile)**: Permanent limit of 2 total, upgrade to Pro for more
- **Free users (desktop)**: Feature blocked, upgrade to Pro for access
- **Pro users**: Wait until next month or contact support

#### Performance Issues

**Issue**: App loading slowly
**Solution**:
1. Check internet connection
2. Clear browser cache
3. Close unnecessary tabs
4. Restart browser

**Issue**: Captures not syncing
**Solution**:
1. Check internet connection
2. Refresh dashboard
3. Logout and login again
4. Contact support if data missing

### Error Messages & Meanings

| Error Message | Meaning | Solution |
|---------------|---------|----------|
| "Session expired" | Authentication token invalid | Login again |
| "Daily limit reached" | Free plan limit hit | Upgrade or wait |
| "Monthly limit reached" | Pro OCR limit hit | Contact support |
| "RLS policy violation" | Database permission error | Contact support |
| "Failed to save capture" | Network or database error | Retry or contact support |
| "No text found in image" | OCR couldn't detect text | Use clearer image |

---

## Technical Support

### Contact Information
- **Email**: support@textvault.com
- **Response Time**: 24-48 hours
- **Support Hours**: Monday-Friday, 9 AM - 5 PM EST

### What to Include in Support Requests
1. **User email** associated with account
2. **Detailed description** of the issue
3. **Steps to reproduce** the problem
4. **Browser version** and operating system
5. **Screenshots** if applicable
6. **Error messages** (exact text)

### Escalation Process
1. **Level 1**: Basic troubleshooting and account issues
2. **Level 2**: Technical issues and billing problems
3. **Level 3**: Database issues and complex technical problems

### Self-Service Resources
- **FAQ Section**: Common questions and answers
- **Video Tutorials**: Step-by-step visual guides
- **Knowledge Base**: Detailed articles and guides
- **Community Forum**: User discussions and tips

---

## Frequently Asked Questions

### General Questions

**Q: Is Text Vault free to use?**
A: Yes, we offer a free plan with 2 daily captures from ChatGPT and 2 daily OCR extractions. Pro plan ($3/month) offers unlimited captures from any website and 300 monthly OCR extractions.

**Q: Do I need to install anything?**
A: Yes, install our Chrome extension for the floating widget feature. You can also use the web app directly without the extension.

**Q: Is my data secure?**
A: Yes, all data is encrypted and stored in your personal Supabase database with row-level security. Only you can access your captures.

**Q: Can I use it on mobile?**
A: Yes, install the PWA (Progressive Web App) on your mobile device for full functionality including mobile OCR.

### Feature Questions

**Q: What's the difference between Free and Pro?**
A: Free plan allows 2 daily captures from ChatGPT only. Pro plan offers unlimited captures from any website, folders, tags, advanced search, and 300 monthly OCR extractions.

**Q: How does OCR work?**
A: OCR (Optical Character Recognition) extracts text from images. Mobile users can take photos, desktop users can upload images or paste screenshots. Text is automatically saved to your dashboard.

**Q: Can I organize my captures?**
A: Pro users can organize captures using unlimited nested folders and subfolders, plus tags and advanced search. You can create folder hierarchies like "Work → Projects → Project A → Research". Free users have basic dashboard view only.

**Q: How deep can I nest folders?**
A: Folders have 2 levels only: Main Folder → Subfolder. You cannot create sub-subfolders or deeper nesting.

**Q: How do I assign captures to folders?**
A: Click on a capture → Click "Edit" → Select folder from dropdown in "Folder" field → Save. There's no drag & drop functionality.

**Q: Can I export my data?**
A: Pro users can export captures as Text, PDF, or JSON files. Free users can view and copy text manually.

### Billing Questions

**Q: How do I upgrade to Pro?**
A: Click "Upgrade to Pro" in the app, choose monthly ($3) or yearly ($15), and complete payment. Pro features activate immediately.

**Q: Is there a free trial?**
A: Yes, new users get a 7-day free trial of Pro features. Trial is one-time per user and auto-expires to Free plan.

**Q: Can I cancel anytime?**
A: Yes, cancel anytime from your account settings. You'll retain Pro features until the end of your billing period.

**Q: Do you offer refunds?**
A: Contact support@textvault.com for refund requests. We handle refunds on a case-by-case basis.

### Technical Questions

**Q: Which browsers are supported?**
A: Chrome 88+ and any Chromium-based browser (Edge, Brave, etc.) with Manifest V3 support.

**Q: Why isn't the floating widget appearing?**
A: Ensure the extension is installed and enabled. Refresh the webpage and check if other extensions are interfering.

**Q: What if I hit my OCR limit?**
A: Free users get 2 total mobile OCR extractions (lifetime limit). Desktop OCR requires Pro upgrade. Pro users get 300 monthly OCR extractions (mobile + desktop). Contact support if you need more.

**Q: Can I use it offline?**
A: The PWA works offline for viewing saved captures, but capturing new text requires internet connection for saving to database.

---

## Support Agent Guidelines

### Response Templates

#### Installation Help
"I'd be happy to help you install Text Vault! Here are the steps:
1. Visit the Chrome Web Store
2. Search for 'Text Vault'
3. Click 'Add to Chrome'
4. The extension icon will appear in your toolbar
5. Click the icon to create your account

If you're having trouble, please let me know your browser version and I can provide more specific guidance."

#### Upgrade Assistance
"Great choice upgrading to Pro! Here's how:
1. Click any 'Upgrade to Pro' button in the app
2. Choose monthly ($3) or yearly ($15) - yearly saves 58%!
3. Enter your payment information
4. Pro features activate immediately

Pro includes unlimited captures from any website, folders, tags, advanced search, and 300 monthly OCR extractions. Need help with anything specific?"

#### OCR Limit Reached
"I see you've reached your OCR limit. Here are your options:

**Free Plan Users**: You get 2 total mobile OCR extractions (lifetime limit). Desktop OCR requires Pro upgrade. Upgrade to Pro for 300 monthly extractions (mobile + desktop).

**Pro Plan Users**: You get 300 OCR extractions per month. If you need more, I can connect you with our team to discuss increasing your limit.

Would you like help upgrading or have questions about OCR features?"

#### Technical Issues
"I'm sorry you're experiencing technical difficulties. To help resolve this quickly, could you please provide:
1. Your account email
2. What browser and version you're using
3. The exact error message (if any)
4. Steps you took before the issue occurred

This information will help me provide the most accurate solution."

### Escalation Triggers
- Database or server errors
- Billing disputes or payment issues
- Feature requests or bug reports
- Account deletion requests
- Data export requests
- Refund requests

---

*This documentation is designed to train AI support agents to provide comprehensive, accurate, and helpful support to Text Vault users. Update regularly as features and policies change.*