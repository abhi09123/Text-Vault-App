# Deploy Razorpay Webhook

## 1. Deploy the webhook function:
```bash
supabase functions deploy razorpay-webhook
```

## 2. Set environment variables in Supabase:
```bash
supabase secrets set RAZORPAY_WEBHOOK_SECRET=your_webhook_secret_from_razorpay_dashboard
```

## 3. Configure Razorpay webhook:
- Go to Razorpay Dashboard → Settings → Webhooks
- Add webhook URL: `https://your-project.supabase.co/functions/v1/razorpay-webhook`
- Select events: `subscription.activated`, `subscription.charged`, `payment.captured`
- Set webhook secret (same as step 2)

## 4. Update your payment integration:
```javascript
// In your Razorpay success handler:
await handleRazorpaySuccess(response, user.id, 'monthly', user.email)
// The webhook will automatically activate Pro plan
```

## 5. For immediate activation (current users):
```javascript
import { activateProPlan } from './src/lib/razorpayHandler'
await activateProPlan(user.id, 'monthly')
window.location.reload()
```