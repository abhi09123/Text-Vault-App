# Dual Payment Gateway Setup Guide

## Overview

Your app now supports **geo-based payment gateway selection**:

- **🇮🇳 India:** Razorpay (₹300/month, ₹1500/year)
- **🌍 All other countries:** PayPal (converted pricing)

## Architecture

### Geo-Detection Flow
1. **IP Geolocation** → Detect user's country/currency
2. **India Check** → If country='IN' or currency='INR'
3. **Gateway Selection** → Show Razorpay for India, PayPal for others
4. **Pricing Display** → Fixed INR pricing for India, converted for others

### Payment Flow
```
User Location Detection
├── India (IN/INR)
│   ├── Show: ₹300/₹1500 pricing
│   ├── Gateway: Razorpay
│   └── Process: create-razorpay-order → Razorpay Checkout
└── Other Countries
    ├── Show: Converted pricing
    ├── Gateway: PayPal
    └── Process: create-paypal-subscription → PayPal Checkout
```

## Files Created/Modified

### ✅ Frontend Changes
- [`src/pages/Pricing.tsx`](src/pages/Pricing.tsx) - Dual gateway UI logic
- [`index.html`](index.html) - Added Razorpay script

### ✅ Backend Functions
- [`supabase/functions/create-razorpay-order/index.ts`](supabase/functions/create-razorpay-order/index.ts) - Razorpay order creation
- [`supabase/functions/razorpay-webhook/index.ts`](supabase/functions/razorpay-webhook/index.ts) - Razorpay webhook handler
- [`supabase/functions/create-paypal-subscription/index.ts`](supabase/functions/create-paypal-subscription/index.ts) - Enhanced PayPal integration
- [`supabase/functions/paypal-webhook/index.ts`](supabase/functions/paypal-webhook/index.ts) - Enhanced PayPal webhook

## Environment Variables Required

### Supabase Edge Functions Environment Variables

```bash
# PayPal Configuration (for non-Indian users)
PAYPAL_CLIENT_ID=your_production_paypal_client_id
PAYPAL_CLIENT_SECRET=your_production_paypal_client_secret
PAYPAL_BASE_URL=https://api-m.paypal.com

# Razorpay Configuration (for Indian users)
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
RAZORPAY_WEBHOOK_SECRET=your_razorpay_webhook_secret

# Supabase Configuration
SUPABASE_URL=your_supabase_project_url
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
```

## Setup Steps

### 1. PayPal Setup (for non-Indian users)
1. **Regenerate credentials** in PayPal Developer Dashboard (old ones were compromised)
2. **Verify plan IDs** exist in your PayPal account:
   - Monthly: `P-2GE31697297939407NCIIVYA`
   - Yearly: `P-8RU448347R781225GNCIIWSQ`
3. **Set environment variables** in Supabase

### 2. Razorpay Setup (for Indian users)
1. **Create Razorpay account** at https://razorpay.com
2. **Get API keys** from Razorpay Dashboard
3. **Create webhook** endpoint: `https://your-project.supabase.co/functions/v1/razorpay-webhook`
4. **Configure webhook events:**
   - `payment.captured`
   - `payment.failed`
   - `order.paid`
5. **Set environment variables** in Supabase

### 3. Database Setup
Create the `razorpay_orders` table:

```sql
CREATE TABLE razorpay_orders (
  id SERIAL PRIMARY KEY,
  order_id VARCHAR(255) UNIQUE NOT NULL,
  user_id UUID NOT NULL REFERENCES auth.users(id),
  amount INTEGER NOT NULL,
  currency VARCHAR(3) NOT NULL DEFAULT 'INR',
  billing_cycle VARCHAR(10) NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'created',
  payment_id VARCHAR(255),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add RLS policies
ALTER TABLE razorpay_orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own orders" ON razorpay_orders
  FOR SELECT USING (auth.uid() = user_id);
```

### 4. Deploy Functions

```bash
# Deploy all payment functions
supabase functions deploy create-paypal-subscription
supabase functions deploy paypal-webhook
supabase functions deploy create-razorpay-order
supabase functions deploy razorpay-webhook

# Set environment variables
supabase secrets set PAYPAL_CLIENT_ID=your_new_paypal_client_id
supabase secrets set PAYPAL_CLIENT_SECRET=your_new_paypal_client_secret
supabase secrets set RAZORPAY_KEY_ID=your_razorpay_key_id
supabase secrets set RAZORPAY_KEY_SECRET=your_razorpay_key_secret
supabase secrets set RAZORPAY_WEBHOOK_SECRET=your_razorpay_webhook_secret
```

## Function URLs

After deployment, your functions will be available at:

### PayPal Functions
- `https://YOUR_PROJECT_REF.supabase.co/functions/v1/create-paypal-subscription`
- `https://YOUR_PROJECT_REF.supabase.co/functions/v1/paypal-webhook`

### Razorpay Functions
- `https://YOUR_PROJECT_REF.supabase.co/functions/v1/create-razorpay-order`
- `https://YOUR_PROJECT_REF.supabase.co/functions/v1/razorpay-webhook`

## Testing

### Test Indian Users (Razorpay)
1. **Use VPN** to connect from India or manually set `isIndianUser = true`
2. **Verify pricing** shows ₹300/₹1500
3. **Test payment** with Razorpay test cards
4. **Check webhook** processing in Supabase logs

### Test Non-Indian Users (PayPal)
1. **Use VPN** from other countries
2. **Verify pricing** shows converted amounts
3. **Test payment** with PayPal sandbox
4. **Check webhook** processing in Supabase logs

## User Experience

### For Indian Users 🇮🇳
- **Pricing:** ₹300/month, ₹1500/year (fixed amounts)
- **Currency:** Indian Rupee (₹)
- **Gateway:** Razorpay checkout
- **Payment Methods:** Cards, UPI, Net Banking, Wallets
- **Language:** English (can be localized)

### For International Users 🌍
- **Pricing:** Converted to local currency
- **Currency:** Auto-detected (USD, EUR, GBP, etc.)
- **Gateway:** PayPal checkout
- **Payment Methods:** PayPal, Credit/Debit cards
- **Language:** English

## Monitoring & Logs

### Supabase Function Logs
```bash
# Monitor Razorpay functions
supabase functions logs create-razorpay-order
supabase functions logs razorpay-webhook

# Monitor PayPal functions
supabase functions logs create-paypal-subscription
supabase functions logs paypal-webhook
```

### Key Metrics to Monitor
- **Geo-detection accuracy** - Are users being correctly identified?
- **Payment success rates** - Razorpay vs PayPal conversion rates
- **Error rates** - Function failures, webhook issues
- **Currency conversion** - Pricing display accuracy

## Troubleshooting

### Common Issues

#### "Payment gateway not available"
- **Check:** Environment variables are set correctly
- **Check:** Functions are deployed successfully
- **Check:** User location detection is working

#### "Order creation failed"
- **Razorpay:** Verify API keys and webhook secret
- **PayPal:** Verify credentials and plan IDs exist

#### "Webhook not processing"
- **Check:** Webhook URLs are configured correctly
- **Check:** Webhook signatures are being validated
- **Check:** Database permissions for webhook functions

### Debug Mode
Add this to your pricing component for debugging:
```javascript
console.log('Debug Info:', {
  isIndianUser,
  localCurrencyCode,
  convertedMonthlyPrice,
  convertedYearlyPrice
})
```

## Security Considerations

### ✅ Implemented
- **Environment variables** for all sensitive credentials
- **Webhook signature verification** for both gateways
- **Input validation** in all functions
- **Error handling** with user-friendly messages

### 🔒 Additional Recommendations
- **Rate limiting** on payment endpoints
- **IP whitelisting** for webhook endpoints
- **Audit logging** for all payment transactions
- **Regular credential rotation**

## Next Steps

1. **Test thoroughly** with both payment gateways
2. **Monitor conversion rates** and optimize as needed
3. **Add analytics** to track geo-based performance
4. **Consider adding more payment methods** (Stripe, etc.)
5. **Implement subscription management** UI for users

## Support

If you encounter issues:
1. **Check function logs** in Supabase dashboard
2. **Verify environment variables** are set correctly
3. **Test webhook endpoints** manually
4. **Review payment gateway dashboards** for transaction status

The dual payment gateway system is now ready for production! 🚀