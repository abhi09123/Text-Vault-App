# 🔍 PWA Console Debugging Guide

## How to Check Console Errors in PWAs

### 📱 **Android Devices**

#### **Method 1: Chrome Remote Debugging (Recommended)**
1. **Enable Developer Options** on Android:
   - Go to `Settings` → `About Phone`
   - Tap `Build Number` 7 times
   - Go back to `Settings` → `Developer Options`
   - Enable `USB Debugging`

2. **Connect to Computer**:
   - Connect Android device to computer via USB
   - Open Chrome on computer
   - Go to `chrome://inspect/#devices`
   - Your device should appear under "Remote Target"

3. **Inspect PWA**:
   - Open your PWA on Android device
   - In Chrome on computer, click `Inspect` next to your PWA
   - Console tab will show all errors and logs

#### **Method 2: Chrome DevTools on Mobile**
1. **Open PWA** in Chrome mobile browser
2. **Access DevTools**:
   - Type in address bar: `chrome://inspect/#devices`
   - Or use Chrome's menu → `More Tools` → `Developer Tools`
   - **Note**: Limited functionality on mobile

#### **Method 3: Edge DevTools (Android)**
1. **Install Microsoft Edge** on Android
2. **Open PWA** in Edge
3. **Access Console**:
   - Tap menu (3 dots) → `Developer Tools`
   - Select `Console` tab

### 🍎 **iOS Devices**

#### **Method 1: Safari Web Inspector (Mac Required)**
1. **Enable Web Inspector** on iOS:
   - `Settings` → `Safari` → `Advanced`
   - Enable `Web Inspector`

2. **Connect to Mac**:
   - Connect iOS device to Mac via USB
   - Open Safari on Mac
   - Go to `Develop` menu → [Your Device Name]
   - Select your PWA from the list

3. **Debug Console**:
   - Web Inspector opens with full console access
   - View errors, logs, and network requests

#### **Method 2: iOS Safari Console (Limited)**
1. **Open PWA** in Safari on iOS
2. **Access Console** (iOS 16.4+):
   - Long press address bar
   - Select `Web Inspector` (if available)
   - **Note**: Very limited compared to desktop

### 💻 **Desktop PWAs**

#### **Chrome/Edge PWA**
1. **Right-click** anywhere in PWA
2. **Select** `Inspect` or `Inspect Element`
3. **Console tab** shows all errors and logs

#### **Alternative Method**:
1. **Press** `F12` or `Ctrl+Shift+I` (Windows) / `Cmd+Option+I` (Mac)
2. **Console tab** opens with full debugging capabilities

---

## 🛠️ **Debugging Your Text Vault PWA**

### **Step-by-Step Console Debugging**

#### **1. Open Console Before Testing**
```javascript
// You should see these logs when PWA loads:
🔧 Service Worker: Installing version 5
✅ Service Worker: Activated successfully
📱 PWA: Ready for Web Share Target
```

#### **2. Test Web Share Target**
```javascript
// When sharing content, look for:
📨 Service Worker: Received share request
📝 Storing shared data: {title: "...", text: "...", url: "..."}
🔄 Redirecting to: /capture?shared=true
```

#### **3. Monitor Save Operation**
```javascript
// When saving shared content:
🔄 Starting save process...
✅ Session valid, user authenticated
📝 Saving capture data: {...}
🔍 Testing Supabase connectivity...
🔧 Supabase URL: Set
🔧 Supabase Key: Set
🌐 Supabase connectivity test: 200 OK
✅ Capture saved successfully!
```

#### **4. Watch for Errors**
```javascript
// Common error patterns:
❌ Failed to fetch
❌ PGRST301: JWT expired
❌ Network request failed
❌ TypeError: Cannot read property...
```

### **Specific Error Debugging Commands**

#### **Test Environment Variables**
```javascript
// Paste in console:
console.log('Environment Check:', {
  supabaseUrl: !!import.meta.env.VITE_SUPABASE_URL,
  supabaseKey: !!import.meta.env.VITE_SUPABASE_ANON_KEY,
  isDev: import.meta.env.DEV
});
```

#### **Test Supabase Connectivity**
```javascript
// Paste in console:
fetch('https://gophivshczfltpnnuzto.supabase.co/rest/v1/')
  .then(response => {
    console.log('✅ Supabase connectivity:', response.status, response.ok);
    return response.text();
  })
  .then(text => console.log('Response:', text))
  .catch(error => console.error('❌ Connectivity failed:', error));
```

#### **Check Service Worker Status**
```javascript
// Paste in console:
navigator.serviceWorker.getRegistrations().then(registrations => {
  console.log('Service Workers:', registrations.map(reg => ({
    scope: reg.scope,
    state: reg.active?.state,
    scriptURL: reg.active?.scriptURL
  })));
});
```

#### **Test Web Share API Support**
```javascript
// Paste in console:
console.log('Web Share Support:', {
  canShare: 'share' in navigator,
  canReceiveShares: 'serviceWorker' in navigator
});
```

---

## 🚨 **Common Console Error Solutions**

### **"Failed to fetch" Errors**
```javascript
// Look for these specific patterns:
❌ TypeError: Failed to fetch
❌ NetworkError: A network error occurred
❌ ERR_NETWORK_CHANGED
```
**Solution**: Check network connectivity and Supabase credentials

### **JWT/Authentication Errors**
```javascript
❌ PGRST301: JWT expired
❌ Invalid JWT token
❌ Authentication failed
```
**Solution**: User needs to log in again

### **Service Worker Errors**
```javascript
❌ Service Worker registration failed
❌ Cache operation failed
❌ Fetch event error
```
**Solution**: Clear browser cache and reload

### **PWA Installation Errors**
```javascript
❌ Installation failed
❌ Manifest parsing error
❌ Service Worker activation failed
```
**Solution**: Check manifest.json and service worker syntax

---

## 📋 **Quick Debugging Checklist**

### **Before Reporting Issues**:
1. ✅ **Open console** using methods above
2. ✅ **Clear browser cache** and reload PWA
3. ✅ **Check network connectivity**
4. ✅ **Verify user is logged in**
5. ✅ **Test on different browser** if possible
6. ✅ **Copy exact error messages** from console
7. ✅ **Note device/browser version**

### **Information to Collect**:
- **Device**: Android/iOS version
- **Browser**: Chrome/Safari/Edge version
- **PWA Status**: Installed or browser tab
- **Error Messages**: Exact console output
- **Steps to Reproduce**: What you were doing when error occurred
- **Network**: WiFi/Mobile data status

---

## 🔧 **Advanced Debugging Tools**

### **Network Tab Monitoring**
1. **Open DevTools** → **Network tab**
2. **Filter by XHR/Fetch** to see API calls
3. **Look for failed requests** (red entries)
4. **Check request/response details**

### **Application Tab (PWA Specific)**
1. **Open DevTools** → **Application tab**
2. **Service Workers**: Check registration status
3. **Storage**: View cached data and localStorage
4. **Manifest**: Verify PWA configuration

### **Console Commands for Deep Debugging**
```javascript
// View all stored data
console.log('LocalStorage:', localStorage);
console.log('SessionStorage:', sessionStorage);

// Check PWA installation status
window.addEventListener('beforeinstallprompt', (e) => {
  console.log('PWA installable:', e);
});

// Monitor all fetch requests
const originalFetch = window.fetch;
window.fetch = function(...args) {
  console.log('🌐 Fetch request:', args[0]);
  return originalFetch.apply(this, args)
    .then(response => {
      console.log('✅ Fetch response:', response.status, args[0]);
      return response;
    })
    .catch(error => {
      console.error('❌ Fetch error:', error, args[0]);
      throw error;
    });
};
```

---

## 📞 **Getting Help**

When reporting console errors, include:
1. **Full error message** from console
2. **Device and browser information**
3. **Steps that led to the error**
4. **Screenshot of console** if possible
5. **Network connectivity status**

This comprehensive debugging approach will help identify and resolve any PWA issues quickly and effectively.