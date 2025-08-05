# Fix for "Resource unavailable" Error When Saving

## Problem Description

When users try to save shared content, they get a "Resource unavailable" error instead of successfully saving to their vault.

## Root Cause

The service worker's fetch handler was intercepting **ALL** network requests, including API calls to Supabase, and returning a fallback "Resource unavailable" response when the cache/fetch operations failed.

## Solution Implemented

### **Updated Service Worker** (`public/sw.js` - v5)

**Key Changes:**

1. **Skip API Requests**: Service worker now bypasses all Supabase API calls
```javascript
// Skip API requests - let them go directly to the network
if (event.request.url.includes('supabase.co') || 
    event.request.url.includes('/rest/v1/') ||
    event.request.url.includes('/auth/v1/') ||
    event.request.url.includes('/functions/v1/')) {
  return; // Let the request go through normally
}
```

2. **Same-Origin Only**: Only cache same-origin requests (your app's static files)
```javascript
// Only cache same-origin requests
const requestUrl = new URL(event.request.url);
const currentUrl = new URL(self.location.href);

if (requestUrl.origin !== currentUrl.origin) {
  return; // Let cross-origin requests go through normally
}
```

3. **Removed Fallback Error Response**: No more "Resource unavailable" fallback
```javascript
// OLD (problematic):
return new Response('Resource unavailable', {
  status: 503,
  statusText: 'Service Unavailable'
});

// NEW (fixed):
throw err; // Let the error propagate naturally
```

## What This Fixes

### **Before Fix:**
- Service worker intercepted Supabase API calls
- Failed API calls returned "Resource unavailable"
- Users couldn't save content to database

### **After Fix:**
- Service worker ignores API calls completely
- Supabase requests go directly to the server
- Normal error handling applies (network errors, auth errors, etc.)
- Users can save content successfully

## Deployment Steps

### **For Developers:**
1. **Deploy updated service worker** (`text-vault-v5`)
2. **Force service worker update** in browser dev tools
3. **Test saving functionality**

### **For Users:**
1. **Refresh the page** (service worker will auto-update)
2. **Or clear browser data** and reinstall PWA
3. **Test sharing and saving** functionality

## Verification

### **Success Indicators:**
- ✅ No more "Resource unavailable" errors
- ✅ Supabase API calls work normally
- ✅ Users can save shared content successfully
- ✅ Web Share Target still works for POST requests
- ✅ Static files still cached properly

### **Console Logs to Look For:**
```
🔄 Bypassing cache for API request: https://...supabase.co/rest/v1/captures
🌐 Skipping cross-origin request: https://...supabase.co/...
📨 Handling Web Share Target request (for share functionality)
```

## Service Worker Strategy

### **What Service Worker Handles:**
- ✅ Web Share Target POST requests (`/capture`)
- ✅ Static file caching (HTML, CSS, JS from same origin)
- ✅ Offline fallback for HTML pages

### **What Service Worker Ignores:**
- ❌ Supabase API calls (`*.supabase.co`)
- ❌ Authentication requests (`/auth/v1/`)
- ❌ Database operations (`/rest/v1/`)
- ❌ Edge functions (`/functions/v1/`)
- ❌ Cross-origin requests

## Testing the Fix

### **Test Cases:**
1. **Share content** from mobile app → Should work
2. **Save shared content** → Should save successfully
3. **Login/logout** → Should work normally
4. **Load user profile** → Should work normally
5. **Fetch captures list** → Should work normally

### **Error Handling:**
- Network errors now show proper error messages
- Authentication errors handled correctly
- Database errors display specific messages
- No more generic "Resource unavailable" errors

## Emergency Rollback

If issues persist, you can temporarily disable service worker caching:

```javascript
// Minimal service worker - Web Share Target only
self.addEventListener('fetch', (event) => {
  // Only handle Web Share Target
  if (event.request.method === 'POST' && event.request.url.includes('capture')) {
    event.respondWith(handleSharedContent(event.request));
  }
  // Let everything else go through normally
});
```

The updated service worker (`text-vault-v5`) should resolve the "Resource unavailable" error by properly separating Web Share Target functionality from API request handling.