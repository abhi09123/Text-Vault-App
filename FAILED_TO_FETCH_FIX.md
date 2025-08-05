# Fix for "Failed to fetch" Error When Saving Shared Content

## Problem Description

When users try to save shared content through the Web Share Target API, they encounter a "Failed to fetch" error, preventing the content from being saved to their vault.

## Root Causes

The "Failed to fetch" error can occur due to several reasons:

### 1. **Network Connectivity Issues**
- Poor mobile internet connection
- Intermittent network failures
- DNS resolution problems

### 2. **Authentication Problems**
- Expired JWT tokens
- Session timeout
- Invalid authentication state

### 3. **Database/API Issues**
- Supabase service unavailable
- Row Level Security (RLS) policy violations
- Missing database tables or columns

### 4. **Browser/PWA Issues**
- Service worker conflicts
- Cache corruption
- Browser security restrictions

## Solutions Implemented

### 1. **Enhanced Error Handling** (`src/components/CaptureFromShare.tsx`)

**Added comprehensive debugging:**
```javascript
// Session validation before save
const { data: { session }, error: sessionError } = await supabase.auth.getSession();
if (!session) {
  throw new Error('No active session. Please log in again.');
}

// Detailed error logging
console.log('🔄 Starting save process...');
console.log('User:', user?.id);
console.log('📝 Saving capture data:', captureData);
```

**Specific error messages:**
```javascript
if (error.message?.includes('fetch')) {
  errorMessage = 'Network error: Unable to connect to server. Please check your internet connection and try again.';
} else if (error.message?.includes('JWT') || error.message?.includes('session')) {
  errorMessage = 'Authentication expired. Please refresh the page and log in again.';
}
```

### 2. **Profile Creation Fallback**

**Auto-create missing profiles:**
```javascript
// If profile doesn't exist, create a default one
if (error.code === 'PGRST116' || error.message?.includes('No rows')) {
  const { data: newProfile } = await supabase
    .from('profiles')
    .insert({
      id: user?.id,
      plan: 'free',
      messages_count: 0,
      daily_messages_count: 0
    });
}
```

### 3. **Retry Mechanism** (Optional Enhancement)

Add retry logic for network failures:
```javascript
const saveWithRetry = async (data, maxRetries = 3) => {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const result = await supabase.from('captures').insert(data);
      return result;
    } catch (error) {
      if (attempt === maxRetries) throw error;
      await new Promise(resolve => setTimeout(resolve, 1000 * attempt));
    }
  }
};
```

## Debugging Steps

### 1. **Check Browser Console**
Open browser dev tools and look for:
- `🔄 Starting save process...`
- `✅ Session valid, user authenticated`
- `📝 Saving capture data:`
- `❌ Save error details:`

### 2. **Verify Network Connection**
```javascript
// Test network connectivity
fetch('https://gophivshczfltpnnuzto.supabase.co/rest/v1/')
  .then(response => console.log('Supabase reachable:', response.ok))
  .catch(error => console.error('Network error:', error));
```

### 3. **Check Authentication State**
```javascript
// Verify user session
supabase.auth.getSession().then(({ data, error }) => {
  console.log('Session:', data.session ? 'Valid' : 'Invalid');
  console.log('User:', data.session?.user?.id);
});
```

### 4. **Test Database Connection**
```javascript
// Test basic database query
supabase.from('profiles').select('count').then(({ data, error }) => {
  console.log('Database accessible:', !error);
  if (error) console.error('DB Error:', error);
});
```

## Common Error Codes and Solutions

### **PGRST301 - RLS Policy Violation**
```
Error: Row level security policy violation
```
**Solution:** Check if user has proper permissions to insert into captures table.

### **PGRST116 - Table Not Found**
```
Error: The captures table was not found
```
**Solution:** Verify database schema and table existence.

### **JWT Expired**
```
Error: JWT expired
```
**Solution:** Refresh authentication session.

### **Network Error**
```
TypeError: Failed to fetch
```
**Solution:** Check internet connection and retry.

## Testing the Fix

### **Step 1: Deploy Enhanced Code**
1. Deploy the updated `CaptureFromShare.tsx` component
2. Clear service worker cache
3. Reinstall PWA on mobile device

### **Step 2: Test with Debug Console**
1. Open browser dev tools
2. Go to Console tab
3. Share content and attempt to save
4. Monitor console logs for detailed error information

### **Step 3: Test Different Scenarios**
- **Good network connection**
- **Poor network connection**
- **Airplane mode → reconnect**
- **Different content sizes**
- **Different source URLs**

## Manual Workarounds

### **For Users Experiencing Issues:**

1. **Refresh and Retry:**
   - Refresh the page
   - Try saving again

2. **Check Internet Connection:**
   - Ensure stable internet connection
   - Try switching between WiFi and mobile data

3. **Re-login:**
   - Log out and log back in
   - This refreshes the authentication session

4. **Clear App Data:**
   - Uninstall PWA
   - Clear browser cache
   - Reinstall PWA

### **For Developers:**

1. **Check Supabase Status:**
   - Visit Supabase dashboard
   - Check service status
   - Verify API keys and permissions

2. **Database Schema Verification:**
   ```sql
   -- Verify captures table exists
   SELECT * FROM information_schema.tables 
   WHERE table_name = 'captures';
   
   -- Check RLS policies
   SELECT * FROM pg_policies 
   WHERE tablename = 'captures';
   ```

3. **Test API Endpoints:**
   ```bash
   # Test Supabase REST API
   curl -H "apikey: YOUR_ANON_KEY" \
        -H "Authorization: Bearer YOUR_JWT" \
        https://your-project.supabase.co/rest/v1/captures
   ```

## Prevention Strategies

### **1. Offline Support**
```javascript
// Store failed saves for retry when online
if (!navigator.onLine) {
  localStorage.setItem('pendingSave', JSON.stringify(captureData));
  setError('You are offline. Content will be saved when connection is restored.');
}
```

### **2. Connection Monitoring**
```javascript
// Monitor network status
window.addEventListener('online', () => {
  const pendingSave = localStorage.getItem('pendingSave');
  if (pendingSave) {
    // Retry failed save
    handleSave(JSON.parse(pendingSave));
  }
});
```

### **3. Progressive Enhancement**
```javascript
// Fallback to local storage if server fails
try {
  await saveToServer(data);
} catch (error) {
  await saveToLocalStorage(data);
  setError('Saved locally. Will sync when connection improves.');
}
```

## Expected Results After Fix

1. **Better Error Messages:** Users see specific, actionable error messages
2. **Automatic Recovery:** Missing profiles are created automatically
3. **Detailed Logging:** Developers can diagnose issues from console logs
4. **Graceful Degradation:** App continues to work even with partial failures

## Monitoring and Analytics

### **Add Error Tracking:**
```javascript
// Track save failures
if (error) {
  // Send to analytics service
  analytics.track('capture_save_failed', {
    error_type: error.code || 'unknown',
    error_message: error.message,
    user_id: user?.id,
    shared_content: !!sharedData
  });
}
```

The enhanced error handling should provide much better visibility into what's causing the "Failed to fetch" error and help users resolve the issue more effectively.