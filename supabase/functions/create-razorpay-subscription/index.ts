import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

const RAZORPAY_KEY_ID = Deno.env.get('RAZORPAY_KEY_ID')
const RAZORPAY_KEY_SECRET = Deno.env.get('RAZORPAY_KEY_SECRET')

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { billingCycle, userId, userEmail, redirectUrl } = await req.json()
    
    if (!RAZORPAY_KEY_ID || !RAZORPAY_KEY_SECRET) {
      throw new Error('Razorpay credentials not configured')
    }
    
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    // Get user details
    const { data: user, error: userError } = await supabaseClient.auth.admin.getUserById(userId)
    if (userError || !user) {
      throw new Error('User not found')
    }

    // Plan IDs
    const PLAN_IDS = {
      monthly: 'plan_RDxT2T9Olng49i', // ₹25 monthly plan
      yearly: 'plan_R1HDxeLrHGw560'   // ₹1500 yearly plan
    }
    
    const planId = PLAN_IDS[billingCycle]
    const amount = billingCycle === 'yearly' ? 150000 : 2500
    
    const authString = `${RAZORPAY_KEY_ID}:${RAZORPAY_KEY_SECRET}`
    const encodedAuth = btoa(authString)

    // Create subscription
    const subscriptionResponse = await fetch('https://api.razorpay.com/v1/subscriptions', {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${encodedAuth}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        plan_id: planId,
        customer_notify: 1,
        quantity: 1,
        total_count: billingCycle === 'yearly' ? 10 : 60,
        notify_info: {
          notify_email: userEmail || user.user.email,
          notify_phone: null
        },
        notes: {
          user_id: userId,
          email: userEmail || user.user.email,
          billing_cycle: billingCycle,
          redirect_url: redirectUrl
        }
      })
    })

    if (!subscriptionResponse.ok) {
      const errorText = await subscriptionResponse.text()
      console.error('Razorpay API Error:', {
        status: subscriptionResponse.status,
        statusText: subscriptionResponse.statusText,
        error: errorText,
        planId,
        billingCycle,
        amount
      })
      throw new Error(`Subscription creation failed (${subscriptionResponse.status}): ${errorText}`)
    }

    const subscription = await subscriptionResponse.json()

    // Store subscription in database
    await supabaseClient
      .from('subscriptions')
      .insert({
        user_id: userId,
        razorpay_subscription_id: subscription.id,
        razorpay_plan_id: planId,
        status: subscription.status,
        billing_cycle: billingCycle,
        amount: amount,
        currency: 'INR'
      })

    return new Response(JSON.stringify({
      success: true,
      subscriptionId: subscription.id,
      shortUrl: subscription.short_url || `https://rzp.io/i/${subscription.id}`
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200
    })

  } catch (error) {
    console.error('Subscription creation error:', error)
    return new Response(JSON.stringify({
      success: false,
      error: error.message
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 400
    })
  }
})