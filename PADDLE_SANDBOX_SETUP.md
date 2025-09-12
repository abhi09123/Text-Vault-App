# Paddle Sandbox Setup Guide

## 1. Create Paddle Sandbox Account
1. Go to [Paddle Sandbox](https://sandbox-vendors.paddle.com/)
2. Create a free sandbox account
3. Complete account setup

## 2. Create Products & Prices
1. **Go to Catalog → Products**
2. **Create Product**: "Text Vault Pro"
3. **Create Prices**:
   - Monthly: $3/month recurring
   - Yearly: $15/year recurring

## 3. Get API Keys
1. **Go to Developer Tools → Authentication**
2. **Create API Key** with these permissions:
   - `transaction:read`
   - `transaction:write` 
   - `product:read`
   - `price:read`
3. **Copy the API Key**

## 4. Set Environment Variables
In Supabase Dashboard → Edge Functions → Environment Variables:

```env
PADDLE_API_KEY=your_sandbox_api_key_here
PADDLE_WEBHOOK_SECRET=your_webhook_secret_here
SITE_URL=https://your-netlify-domain.netlify.app
```

## 5. Update Price IDs
After creating prices, update the `priceIds` in:
`supabase/functions/create-paddle-checkout/index.ts`

```typescript
const priceIds = {
  monthly: 'pri_01your_actual_monthly_price_id',
  yearly: 'pri_01your_actual_yearly_price_id'
}
```

## 6. Configure Webhooks
1. **Go to Developer Tools → Notifications**
2. **Add Webhook Endpoint**:
   - URL: `https://your-project.supabase.co/functions/v1/paddle-webhook`
   - Events: `transaction.completed`
3. **Copy Webhook Secret**

## 7. Deploy Functions
```bash
supabase functions deploy create-paddle-checkout
supabase functions deploy paddle-webhook
```

## 8. Test Payment Flow
1. **Go to your pricing page**
2. **Click "Upgrade to Pro"**
3. **Use Paddle test cards**:
   - Success: `4000000000000002`
   - Decline: `4000000000000069`

## 9. Sandbox Test Cards
- **Visa**: 4000000000000002
- **Mastercard**: 5555555555554444
- **Amex**: 378282246310005
- **Decline**: 4000000000000069

## 10. Monitor Transactions
- **Sandbox Dashboard**: Check transactions
- **Supabase Logs**: Monitor function execution
- **Database**: Verify Pro plan activation

## Environment Variables Template
```env
# Paddle Sandbox
PADDLE_API_KEY=live_xxx (this is actually sandbox key)
PADDLE_WEBHOOK_SECRET=pdl_ntfns_xxx
SITE_URL=https://your-domain.netlify.app

# Supabase (already configured)
SUPABASE_URL=https://xxx.supabase.co
SUPABASE_SERVICE_ROLE_KEY=xxx
```

## Testing Checklist
- [ ] Sandbox account created
- [ ] Products & prices created
- [ ] API key generated
- [ ] Environment variables set
- [ ] Price IDs updated in code
- [ ] Functions deployed
- [ ] Webhook configured
- [ ] Test payment completed
- [ ] Pro plan activated
- [ ] Success page working