# PayPal Integration Setup Guide

## Critical Security Fix Applied ⚠️

**IMPORTANT**: The hardcoded PayPal credentials in your code have been removed and replaced with environment variables. You must regenerate your PayPal credentials as they were exposed in the codebase.

## Setup Steps

### 1. Regenerate PayPal Credentials (URGENT)
1. Log into [PayPal Developer Dashboard](https://developer.paypal.com/)
2. Go to your production app
3. **Regenerate both Client ID and Client Secret** (the old ones are compromised)
4. Save the new credentials securely

### 2. Set Environment Variables in Supabase
1. Go to your Supabase project dashboard
2. Navigate to Settings → Edge Functions
3. Add these environment variables:

```
PAYPAL_CLIENT_ID=your_new_production_client_id
PAYPAL_CLIENT_SECRET=your_new_production_client_secret
PAYPAL_BASE_URL=https://api-m.paypal.com
```

### 3. Verify PayPal Plan IDs
1. In PayPal Developer Dashboard, go to your production app
2. Navigate to "Products & Plans"
3. Verify these plan IDs exist:
   - Monthly: `P-2GE31697297939407NCIIVYA`
   - Yearly: `P-8RU448347R781225GNCIIWSQ`
4. If they don't exist, create new subscription plans with these exact IDs or update the code with correct IDs

### 4. Test the Integration
1. Deploy the updated functions to Supabase
2. Test with a small transaction
3. Check the improved error logs for any issues

## What Was Fixed

### ✅ Security Issues
- Removed hardcoded credentials from code
- Added environment variable validation
- Credentials now loaded securely at runtime

### ✅ Error Handling
- Added detailed error logging in PayPal functions
- Improved user-friendly error messages in frontend
- Better debugging information for troubleshooting

### ✅ Code Quality
- Added input validation for billing cycles
- Enhanced webhook event logging
- Proper HTTP status codes for different error types

## Common Error Solutions

### "Failed to process payment"
- **Check**: PayPal credentials are correct and not expired
- **Check**: Plan IDs exist in your PayPal account
- **Check**: Environment variables are set in Supabase

### "PayPal configuration error"
- **Fix**: Set PAYPAL_CLIENT_ID and PAYPAL_CLIENT_SECRET in Supabase environment variables

### "Invalid billing cycle"
- **Fix**: Ensure only 'monthly' or 'yearly' values are passed

### "User not found"
- **Fix**: User authentication issue - user should log out and back in

## Monitoring

The updated code now provides detailed logging. Check your Supabase Edge Function logs for:
- PayPal API responses
- Subscription creation details
- Webhook processing information
- Error details with timestamps

## Next Steps After Setup

1. **Regenerate PayPal credentials immediately**
2. **Set environment variables in Supabase**
3. **Verify plan IDs in PayPal Dashboard**
4. **Deploy updated functions**
5. **Test with a small transaction**
6. **Monitor logs for any remaining issues**

## Support

If you continue to experience issues after following this guide:
1. Check Supabase Edge Function logs for detailed error messages
2. Verify PayPal webhook URL is configured correctly
3. Ensure your PayPal account is in good standing
4. Contact PayPal support if API issues persist