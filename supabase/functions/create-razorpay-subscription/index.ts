import { serve } from "https://deno.land/std@0.168.0/http/server.ts"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { billingCycle, userId, userEmail, redirectUrl } = await req.json()
    
    console.log('Received request with parameters:', { billingCycle, userId, userEmail, redirectUrl });
    
    const keyId = Deno.env.get('RAZORPAY_KEY_ID')
    const keySecret = Deno.env.get('RAZORPAY_KEY_SECRET')
    
    console.log('Environment variables - keyId exists:', !!keyId, 'keySecret exists:', !!keySecret);
    
    if (!keyId || !keySecret) {
      throw new Error('Missing Razorpay credentials')
    }
    
    if (!billingCycle || !userId) {
      throw new Error('Missing parameters')
    }

    // ONLY Razorpay subscription - no orders
    const planIds = {
      monthly: 'plan_RDxT2T9Olng49i', // ₹25 monthly
      yearly: 'plan_R1HDxeLrHGw560'   // ₹1500 yearly
    }
    
    const planId = planIds[billingCycle]
    if (!planId) {
      throw new Error('Invalid billing cycle')
    }
    
    // Create base64 encoded auth string
    const auth = btoa(`${keyId}:${keySecret}`)
    
    // Create recurring subscription
    let subscriptionResponse;
    try {
      subscriptionResponse = await fetch('https://api.razorpay.com/v1/subscriptions', {
        method: 'POST',
        headers: {
          'Authorization': `Basic ${auth}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          plan_id: planId,
          customer_notify: 1,
          total_count: billingCycle === 'yearly' ? 5 : 12, // 5 years or 12 months
          redirect_url: redirectUrl,
          notes: {
            user_id: userId,
            email: userEmail,
            billing_cycle: billingCycle,
            app: 'text-vault'
          }
        })
      })
    } catch (fetchError) {
      console.error('Network error during Razorpay API call:', fetchError)
      throw new Error(`Network error: ${fetchError.message}`)
    }

    if (!subscriptionResponse.ok) {
      const errorText = await subscriptionResponse.text()
      console.error('Razorpay API error:', subscriptionResponse.status, errorText)
      throw new Error(`Subscription failed: ${subscriptionResponse.status} - ${errorText}`)
    }

    const subscription = await subscriptionResponse.json()

    return new Response(JSON.stringify({
      success: true,
      subscriptionId: subscription.id,
      shortUrl: subscription.short_url || `https://rzp.io/i/${subscription.id}`,
      status: subscription.status,
      planId: subscription.plan_id
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    })

  } catch (error) {
    return new Response(JSON.stringify({
      success: false,
      error: error.message
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 400
    })
  }
})