# Fix for "Page not found" Error in Web Share Target

## Problem Description

When users tap "Text Vault" in the mobile share menu, they get a "Page not found" error instead of being redirected to the capture page.

## Root Cause

The issue occurs because:

1. **Service Worker Redirect**: The service worker was redirecting directly to `/capture`
2. **React SPA Routing**: React apps use client-side routing, but the service worker does server-side redirects
3. **Missing Route Handling**: The server doesn't know about `/capture` route - it only exists in React

## Solution Implemented

### 1. **Service Worker Changes** (`public/sw.js`)

**Before:**
```javascript
// Direct redirect to /capture (causes 404)
return Response.redirect('/capture?shared=true', 302);
```

**After:**
```javascript
// Redirect to root with parameters, let React handle routing
const captureUrl = new URL('/', baseUrl);
captureUrl.searchParams.set('shared', 'true');
captureUrl.searchParams.set('redirect', 'capture');
return Response.redirect(captureUrl.toString(), 302);
```

### 2. **App.tsx Changes** - Added Redirect Logic

```javascript
useEffect(() => {
  // Check for shared content redirect
  const urlParams = new URLSearchParams(window.location.search)
  const isShared = urlParams.get('shared') === 'true'
  const redirectTo = urlParams.get('redirect')
  
  if (isShared && redirectTo === 'capture') {
    // Handle redirect after auth check
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        // User logged in -> go to capture
        window.location.href = '/capture?shared=true'
      } else {
        // User not logged in -> go to auth first
        window.location.href = '/auth?returnTo=capture&shared=true'
      }
    })
  }
}, [])
```

### 3. **AuthRoute Component** - Handle Return URL

```javascript
const handleAuthSuccess = () => {
  const urlParams = new URLSearchParams(window.location.search)
  const returnTo = urlParams.get('returnTo')
  const isShared = urlParams.get('shared') === 'true'
  
  if (returnTo === 'capture' && isShared) {
    navigate('/capture?shared=true')
  } else {
    navigate('/dashboard')
  }
}
```

## How It Works Now

### **User Flow:**
1. **User shares content** → Service worker receives POST to `/capture`
2. **Service worker** → Stores data, redirects to `/?shared=true&redirect=capture`
3. **React app loads** → Detects shared parameters
4. **Auth check** → If logged in: redirect to `/capture?shared=true`
5. **If not logged in** → Redirect to `/auth?returnTo=capture&shared=true`
6. **After login** → Redirect to `/capture?shared=true`
7. **CaptureFromShare component** → Loads shared data and displays form

### **Technical Flow:**
```
Share Target POST → Service Worker → Root URL with params → React Router → Auth Check → Capture Page
```

## Files Modified

1. **`public/sw.js`**:
   - Changed redirect from `/capture` to `/?shared=true&redirect=capture`
   - Updated cache name to `text-vault-v3`

2. **`src/App.tsx`**:
   - Added shared content detection in useEffect
   - Updated AuthRoute to handle returnTo parameter
   - Added automatic redirect logic after auth check

## Testing the Fix

### **Before Fix:**
- Share content → "Page not found" error

### **After Fix:**
- Share content → Redirects to root → Auth check → Capture page with shared data

### **Test Steps:**
1. **Deploy updated code** to production
2. **Clear service worker** in browser dev tools
3. **Reinstall PWA** on mobile device
4. **Test sharing** from any app
5. **Should redirect properly** to capture page

## Deployment Notes

### **Critical Steps:**
1. **Update service worker cache name** (already done: `text-vault-v3`)
2. **Deploy all changes** to production
3. **Users must reinstall PWA** for changes to take effect
4. **Clear browser cache** if testing on desktop

### **Verification:**
- Check browser console for service worker logs
- Verify redirect URLs in network tab
- Test both authenticated and unauthenticated flows

## Fallback Handling

If the fix doesn't work completely:

### **Alternative Approach:**
```javascript
// In service worker - redirect to a dedicated share handler page
return Response.redirect('/share-handler?data=' + encodeURIComponent(JSON.stringify(sharedData)), 302);
```

### **Emergency Fix:**
```javascript
// Simple redirect to root with all data in URL (not recommended for large content)
const shareUrl = new URL('/', baseUrl);
shareUrl.searchParams.set('shared', 'true');
shareUrl.searchParams.set('text', sharedData.text.substring(0, 1000)); // Truncate if needed
return Response.redirect(shareUrl.toString(), 302);
```

## Expected Result

After implementing this fix:
1. ✅ No more "Page not found" errors
2. ✅ Proper redirect flow for authenticated users
3. ✅ Login prompt for unauthenticated users
4. ✅ Shared data preserved throughout the flow
5. ✅ Capture page loads with pre-filled content

The Web Share Target should now work seamlessly with the React SPA routing system.