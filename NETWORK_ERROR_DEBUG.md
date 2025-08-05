# Debug Guide for Network Error Despite Full Internet

## Problem Description

Users are getting "Network error: Unable to connect to server" when trying to save shared content, even though they have full internet connectivity.

## Enhanced Debugging Implemented

### **Updated Error Handling** (`src/components/CaptureFromShare.tsx`)

**Added comprehensive debugging:**
```javascript
// Test Supabase connectivity
console.log('🔍 Testing Supabase connectivity...');
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

console.log('🔧 Supabase URL:', supabaseUrl ? 'Set' : 'Missing');
console.log('🔧 Supabase Key:', supabaseKey ? 'Set' : 'Missing');

const connectivityTest = await fetch(`${supabaseUrl}/rest/v1/`, {
  method: 'HEAD',
  headers: { 'apikey': supabaseKey || '' }
});
console.log('🌐 Supabase connectivity test:', connectivityTest.status, connectivityTest.statusText);
```

**Improved error categorization:**
- More specific Supabase error codes
- Better distinction between network and other errors
- Development mode debug information

## Debugging Steps

### **1. Check Browser Console**
After attempting to save, look for these logs:
```
🔄 Starting save process...
User: [user-id]
User Profile: [profile-object]
✅ Session valid, user authenticated
📝 Saving capture data: [capture-data]
🔍 Testing Supabase connectivity...
🔧 Supabase URL: Set/Missing
🔧 Supabase Key: Set/Missing
🌐 Supabase connectivity test: [status] [statusText]
❌ Save error details: [error-object]
```

### **2. Environment Variables Check**
```javascript
// In browser console
console.log('VITE_SUPABASE_URL:', import.meta.env.VITE_SUPABASE_URL);
console.log('VITE_SUPABASE_ANON_KEY:', import.meta.env.VITE_SUPABASE_ANON_KEY ? 'Set' : 'Missing');
```

### **3. Manual Supabase Test**
```javascript
// Test Supabase connection manually
fetch('https://gophivshczfltpnnuzto.supabase.co/rest/v1/', {
  method: 'HEAD',
  headers: {
    'apikey': 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdvcGhpdnNoY3pmbHRwbm51enRvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTI1NjI1NjQsImV4cCI6MjA2ODEzODU2NH0.EsZO29gDSzmRw_kyqfHLGCnFXJd5p6R3cQP9rN0D_EQ'
  }
}).then(r => console.log('Manual test:', r.status, r.statusText));
```

### **4. Network Tab Analysis**
1. Open **Developer Tools** → **Network** tab
2. Attempt to save content
3. Look for failed requests to `*.supabase.co`
4. Check request/response details

## Common Causes and Solutions

### **1. Environment Variables Missing**
**Symptoms:**
- Console shows "Supabase URL: Missing" or "Supabase Key: Missing"
- Error: "Missing Supabase environment variables"

**Solution:**
```bash
# Check .env file exists and contains:
VITE_SUPABASE_URL=https://gophivshczfltpnnuzto.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### **2. CORS Issues**
**Symptoms:**
- Console shows CORS error
- Connectivity test fails with CORS message

**Solution:**
- Check Supabase project settings
- Verify domain is allowed in CORS settings
- Ensure HTTPS is used in production

### **3. Service Worker Interference**
**Symptoms:**
- Connectivity test passes but save fails
- Service worker logs show API interception

**Solution:**
```javascript
// Check if service worker is interfering
navigator.serviceWorker.getRegistrations().then(regs => {
  console.log('Active service workers:', regs.length);
  // Temporarily unregister for testing
  regs.forEach(reg => reg.unregister());
});
```

### **4. Authentication Issues**
**Symptoms:**
- Session check passes but save fails
- Error code PGRST301 (permission denied)

**Solution:**
```javascript
// Check current session
supabase.auth.getSession().then(({ data, error }) => {
  console.log('Session valid:', !!data.session);
  console.log('User ID:', data.session?.user?.id);
  console.log('JWT token length:', data.session?.access_token?.length);
});
```

### **5. Database/RLS Issues**
**Symptoms:**
- Connectivity test passes
- Authentication works
- Error code PGRST301 or PGRST116

**Solution:**
- Check Row Level Security policies
- Verify captures table exists
- Test with direct SQL query

## Testing Commands

### **Browser Console Tests:**
```javascript
// 1. Test environment variables
console.log('Env check:', {
  url: !!import.meta.env.VITE_SUPABASE_URL,
  key: !!import.meta.env.VITE_SUPABASE_ANON_KEY
});

// 2. Test basic connectivity
fetch('https://gophivshczfltpnnuzto.supabase.co/rest/v1/')
  .then(r => console.log('Basic connectivity:', r.ok))
  .catch(e => console.error('Connectivity failed:', e));

// 3. Test authenticated request
supabase.auth.getSession().then(({ data }) => {
  if (data.session) {
    return supabase.from('captures').select('count');
  }
}).then(result => console.log('Auth test:', result));

// 4. Test service worker bypass
fetch('https://gophivshczfltpnnuzto.supabase.co/rest/v1/captures', {
  method: 'HEAD',
  headers: {
    'apikey': import.meta.env.VITE_SUPABASE_ANON_KEY
  }
}).then(r => console.log('Direct API test:', r.status));
```

## Expected Debug Output

### **Successful Save:**
```
🔄 Starting save process...
✅ Session valid, user authenticated
📝 Saving capture data: {...}
🔍 Testing Supabase connectivity...
🔧 Supabase URL: Set
🔧 Supabase Key: Set
🌐 Supabase connectivity test: 200 OK
✅ Capture saved successfully: [...]
```

### **Network Error:**
```
🔄 Starting save process...
✅ Session valid, user authenticated
📝 Saving capture data: {...}
❌ Supabase save error: TypeError: Failed to fetch
🔍 Testing Supabase connectivity...
🔧 Supabase URL: Set
🔧 Supabase Key: Set
❌ Supabase connectivity test failed: TypeError: Failed to fetch
```

### **Authentication Error:**
```
🔄 Starting save process...
✅ Session valid, user authenticated
📝 Saving capture data: {...}
❌ Supabase save error: { code: 'PGRST301', message: '...' }
🔍 Testing Supabase connectivity...
🌐 Supabase connectivity test: 200 OK
```

## Next Steps Based on Debug Output

### **If connectivity test fails:**
1. Check internet connection
2. Verify Supabase service status
3. Check firewall/proxy settings
4. Try different network (mobile data vs WiFi)

### **If connectivity test passes but save fails:**
1. Check authentication session
2. Verify RLS policies
3. Check service worker interference
4. Test with different user account

### **If environment variables missing:**
1. Check .env file exists
2. Restart development server
3. Verify build process includes env vars

The enhanced error handling should provide much clearer information about what's actually causing the network error, allowing for targeted fixes.