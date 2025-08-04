# Supabase Edge Functions Deployment Instructions

## Functions That Need to be Deployed

You need to deploy these **2 modified Supabase Edge Functions**:

### 1. PayPal Subscription Creation Function
**File:** [`supabase/functions/create-paypal-subscription/index.ts`](supabase/functions/create-paypal-subscription/index.ts)
**Function Name:** `create-paypal-subscription`

### 2. PayPal Webhook Handler Function  
**File:** [`supabase/functions/paypal-webhook/index.ts`](supabase/functions/paypal-webhook/index.ts)
**Function Name:** `paypal-webhook`

## Deployment Commands

### Prerequisites
1. Install Supabase CLI: `npm install -g supabase`
2. Login to Supabase: `supabase login`
3. Link your project: `supabase link --project-ref YOUR_PROJECT_REF`

### Deploy Commands

```bash
# Navigate to your project root directory
cd "e:/FINAL TAXT VAULT APP/Upgared/Text-Vault-App"

# Deploy the PayPal subscription function
supabase functions deploy create-paypal-subscription

# Deploy the PayPal webhook function
supabase functions deploy paypal-webhook
```

### Alternative: Deploy All Functions
```bash
# Deploy all functions at once
supabase functions deploy
```

## Set Environment Variables (CRITICAL)

**Before deploying**, you MUST set these environment variables in your Supabase project:

```bash
# Set PayPal credentials (use your NEW regenerated credentials)
supabase secrets set PAYPAL_CLIENT_ID=your_new_production_client_id
supabase secrets set PAYPAL_CLIENT_SECRET=your_new_production_client_secret
supabase secrets set PAYPAL_BASE_URL=https://api-m.paypal.com
```

### Via Supabase Dashboard (Alternative)
1. Go to your Supabase project dashboard
2. Navigate to **Settings** → **Edge Functions**
3. Add these environment variables:
   - `PAYPAL_CLIENT_ID` = your new production client ID
   - `PAYPAL_CLIENT_SECRET` = your new production client secret  
   - `PAYPAL_BASE_URL` = `https://api-m.paypal.com`

## Function URLs After Deployment

After deployment, your functions will be available at:

### PayPal Subscription Function
```
https://YOUR_PROJECT_REF.supabase.co/functions/v1/create-paypal-subscription
```

### PayPal Webhook Function  
```
https://YOUR_PROJECT_REF.supabase.co/functions/v1/paypal-webhook
```

## Verify Deployment

### Test PayPal Subscription Function
```bash
curl -X POST https://YOUR_PROJECT_REF.supabase.co/functions/v1/create-paypal-subscription \
  -H "Authorization: Bearer YOUR_ANON_KEY" \
  -H "Content-Type: application/json" \
  -d '{"billingCycle": "monthly", "userId": "test-user-id"}'
```

### Check Function Logs
```bash
# View logs for subscription function
supabase functions logs create-paypal-subscription

# View logs for webhook function  
supabase functions logs paypal-webhook
```

## Important Notes

1. **Deploy AFTER setting environment variables** - functions will fail without proper credentials
2. **Use your NEW PayPal credentials** - the old ones in the code were compromised
3. **Test with a small transaction** after deployment
4. **Monitor the logs** for any errors during testing

## Deployment Checklist

- [ ] Regenerated PayPal credentials in PayPal Developer Dashboard
- [ ] Set environment variables in Supabase (PAYPAL_CLIENT_ID, PAYPAL_CLIENT_SECRET, PAYPAL_BASE_URL)
- [ ] Deployed `create-paypal-subscription` function
- [ ] Deployed `paypal-webhook` function  
- [ ] Tested functions with curl or through your app
- [ ] Verified function logs show no errors
- [ ] Updated PayPal webhook URL in PayPal Dashboard (if needed)

## Troubleshooting

### If deployment fails:
1. Check Supabase CLI is logged in: `supabase status`
2. Verify project is linked: `supabase projects list`
3. Check function syntax: `supabase functions serve` (local test)

### If functions return errors:
1. Check environment variables are set: `supabase secrets list`
2. View function logs: `supabase functions logs FUNCTION_NAME`
3. Verify PayPal credentials are valid and not expired

## Next Steps After Deployment

1. Test payment flow in your application
2. Monitor Supabase function logs for any issues
3. Update PayPal webhook URL if it changed
4. Test both monthly and yearly subscription plans