# Web Share Target API Implementation Guide

## Overview

The Web Share Target API has been successfully implemented in your Text Vault PWA, allowing users to share content from any mobile app or website directly to your application. This feature transforms your PWA into a share target that appears in the native mobile share menu.

## How It Works

### User Flow
1. **Content Discovery**: User finds interesting text on ChatGPT, Twitter, Reddit, or any mobile app/website
2. **Text Selection**: User selects the text (long press on mobile)
3. **Share Menu**: User taps "Share" button, sees "Text Vault" in the share options
4. **Share to Text Vault**: User taps "Text Vault" from share menu
5. **Pre-filled Form**: PWA opens with content pre-populated (text, source URL, title)
6. **Save**: User reviews, edits if needed, and saves to their vault

### Technical Flow
1. **Share Trigger**: Mobile OS sends POST request to `/capture` with shared data
2. **Service Worker**: Intercepts request, extracts data, stores in cache
3. **Redirect**: Service worker redirects to `/capture?shared=true`
4. **Component Load**: `CaptureFromShare` component loads and retrieves cached data
5. **Form Population**: Form is pre-filled with shared content
6. **Save Process**: Standard capture save process with plan limit enforcement

## Files Modified/Created

### Core Implementation
- **`public/manifest.json`**: Added `share_target` configuration
- **`public/sw.js`**: Enhanced service worker to handle shared content
- **`src/components/CaptureFromShare.tsx`**: New component for handling shared data
- **`src/App.tsx`**: Added `/capture` route
- **`src/lib/webShareUtils.ts`**: Utility functions for Web Share functionality

### Testing
- **`src/pages/TestWebShare.tsx`**: Test page for development
- **`WEB_SHARE_TARGET_GUIDE.md`**: This documentation file

## Configuration Details

### Manifest.json Changes
```json
{
  "share_target": {
    "action": "/capture",
    "method": "POST",
    "enctype": "multipart/form-data",
    "params": {
      "title": "title",
      "text": "text",
      "url": "url"
    }
  }
}
```

### Service Worker Enhancement
- Intercepts POST requests to `/capture`
- Extracts shared data from form data
- Stores data in cache with timestamp
- Redirects to capture page with `shared=true` parameter

## Testing the Implementation

### Development Testing
1. **Navigate to Test Page**: Go to `/test-web-share` in your browser
2. **Modify Test Data**: Edit the sample title, text, and URL
3. **Simulate Share**: Click "Simulate Web Share Target" button
4. **Verify Flow**: Should redirect to `/capture` with pre-filled form

### Mobile Testing (Real World)
1. **Install PWA**: Install the PWA on your mobile device
2. **Visit Any Website**: Go to ChatGPT, Twitter, Reddit, etc.
3. **Select Text**: Long press to select interesting text
4. **Share**: Tap the share button
5. **Find Text Vault**: Look for "Text Vault" in the share menu
6. **Test**: Tap "Text Vault" to test the real functionality

### Browser Support
- **Chrome/Edge (Android)**: Full support
- **Safari (iOS)**: Limited support (iOS 15.4+)
- **Firefox**: Limited support
- **Desktop**: Service worker simulation works for testing

## Features Included

### Smart Content Handling
- **Auto-title Generation**: Creates titles from source URLs
- **Source URL Preservation**: Maintains link to original content
- **Content Validation**: Validates shared data before processing
- **Error Handling**: Graceful fallbacks for failed operations

### Plan Integration
- **Free Plan Limits**: Enforces 2 captures/day and ChatGPT-only restriction
- **Pro Features**: Tags and unlimited captures for Pro users
- **Upgrade Prompts**: Contextual upgrade suggestions

### User Experience
- **Pre-filled Forms**: Shared content automatically populates form
- **Source Attribution**: Shows where content came from
- **Mobile Optimized**: Designed for mobile-first experience
- **Offline Support**: Works with existing PWA offline capabilities

## Utility Functions

### Available Functions
- `getSharedData()`: Retrieve shared data from cache
- `generateTitleFromUrl()`: Create titles from URLs
- `isWebShareTargetSupported()`: Check browser support
- `shareContent()`: Share content using Web Share API
- `copyToClipboard()`: Fallback for sharing
- `validateSharedContent()`: Validate shared data

### Usage Example
```typescript
import { getSharedData, generateTitleFromUrl } from '../lib/webShareUtils';

const data = await getSharedData();
if (data) {
  const title = data.title || generateTitleFromUrl(data.url);
  // Use the shared data
}
```

## Security Considerations

### Data Validation
- Content length limits (10,000 characters)
- URL validation for source links
- Sanitization of shared content

### Privacy
- Temporary cache storage only
- Automatic cleanup after retrieval
- No persistent storage of shared data

## Troubleshooting

### Common Issues
1. **Share Target Not Appearing**: 
   - Ensure PWA is installed
   - Check manifest.json is properly served
   - Verify HTTPS deployment

2. **Data Not Loading**:
   - Check service worker registration
   - Verify cache API support
   - Check browser console for errors

3. **Form Not Pre-filling**:
   - Ensure `shared=true` parameter is present
   - Check cache data retrieval
   - Verify component lifecycle

### Debug Steps
1. Open browser dev tools
2. Check Application > Service Workers
3. Verify Cache Storage contains shared data
4. Check Network tab for POST requests to `/capture`
5. Use test page for isolated testing

## Deployment Notes

### Requirements
- HTTPS deployment (required for PWA features)
- Service worker properly registered
- Manifest.json served with correct MIME type
- Cache API support in target browsers

### Verification
1. Install PWA on mobile device
2. Test share functionality from various apps
3. Verify data persistence and cleanup
4. Test plan limit enforcement

## Future Enhancements

### Potential Improvements
- **File Sharing**: Support for image/document sharing
- **Batch Sharing**: Handle multiple items at once
- **Smart Categorization**: Auto-categorize based on source
- **Share Analytics**: Track sharing patterns
- **Custom Share Actions**: Different actions based on content type

### Integration Opportunities
- **Browser Extensions**: Sync with existing Chrome extension
- **Mobile Apps**: Native mobile app with share extensions
- **API Endpoints**: Direct API for third-party integrations

## Support

For issues or questions about the Web Share Target implementation:
1. Check browser compatibility
2. Verify PWA installation
3. Test with the development test page
4. Check service worker and cache status
5. Review console logs for errors

The implementation follows Web Share Target API standards and should work across all supported browsers and platforms.