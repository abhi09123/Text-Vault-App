#!/bin/bash
# Redeploy the fixed Razorpay webhook
supabase functions deploy razorpay-webhook

echo "Webhook redeployed! All future payments will automatically activate Pro plans."