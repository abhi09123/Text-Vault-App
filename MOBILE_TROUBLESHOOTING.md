# Mobile Loading Issues - Troubleshooting Guide

## Quick Fixes Applied

### 1. Viewport and Mobile Optimization
- Fixed viewport meta tag to prevent zoom issues
- Added mobile-specific meta tags
- Removed aggressive cache control headers

### 2. Network Error Handling
- Added 15-second timeout for mobile networks
- Network error detection and recovery screen
- Better error messages for connection issues

### 3. Mobile Debug Component
- Added debug button (appears on mobile or with `?debug=true`)
- Shows device info, network status, and storage availability
- Quick actions to clear cache and reload

### 4. Service Worker Improvements
- Updated cache version to v7
- Mobile-friendly timeout settings
- Better error handling for slow connections

## How to Test

1. **On Mobile Device:**
   - Open the app in mobile browser
   - If it doesn't load, look for red "DEBUG" button in bottom-right
   - Check the debug info for network/storage issues

2. **Force Debug Mode:**
   - Add `?debug=true` to URL: `https://your-app.com?debug=true`
   - This shows debug info even on desktop

3. **Clear Everything:**
   - Use debug panel "Clear Storage & Reload" button
   - Or manually: Settings > Storage > Clear Site Data

## Common Mobile Issues

### Issue 1: White Screen on Load
**Symptoms:** App shows loading spinner forever or white screen
**Solutions:**
- Check network connection (debug panel shows online status)
- Clear browser cache and storage
- Try incognito/private mode

### Issue 2: Service Worker Conflicts
**Symptoms:** App works sometimes but not others
**Solutions:**
- Use "Clear SW & Reload" in debug panel
- Or manually unregister: Dev Tools > Application > Service Workers

### Issue 3: Supabase Connection Issues
**Symptoms:** Network error screen appears
**Solutions:**
- Check if Supabase is accessible from mobile network
- Try different network (WiFi vs mobile data)
- Check firewall/VPN settings

## Debug Information

The debug panel shows:
- Device info (user agent, viewport, pixel ratio)
- Network info (connection type, speed)
- Storage availability (localStorage, sessionStorage)
- Service worker status
- Online/offline status

## Next Steps

If the app still doesn't load:

1. **Check Console Errors:**
   - Open mobile browser dev tools
   - Look for JavaScript errors or network failures

2. **Test Supabase Connection:**
   - Try accessing Supabase URL directly in mobile browser
   - Check if API endpoints respond

3. **Verify Environment Variables:**
   - Ensure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are correct
   - Check if they're accessible from mobile network

4. **Network-Specific Issues:**
   - Try different networks (WiFi, mobile data, VPN)
   - Check if corporate firewall blocks Supabase

## Emergency Fallback

If nothing works, you can:
1. Clear all browser data for the site
2. Restart mobile browser completely
3. Try different mobile browser (Chrome, Safari, Firefox)
4. Check if desktop version works (to isolate mobile-specific issues)