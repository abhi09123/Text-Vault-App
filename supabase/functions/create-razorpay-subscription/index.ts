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
    const { billingCycle, userId } = await req.json()
    
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    // Get user details
    const { data: user } = await supabaseClient.auth.admin.getUserById(userId)
    if (!user) throw new Error('User not found')

    // Create subscription plan if not exists
    const planId = `textvault_pro_${billingCycle}`
    const amount = billingCycle === 'yearly' ? 150000 : 30000 // in paise
    const interval = billingCycle === 'yearly' ? 12 : 1
    const period = 'monthly'

    // Create plan
    const authString = `${RAZORPAY_KEY_ID}:${RAZORPAY_KEY_SECRET}`
    const encodedAuth = btoa(authString)
    
    const planResponse = await fetch('https://api.razorpay.com/v1/plans', {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${encodedAuth}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        id: planId,
        item: {
          name: `Text Vault Pro ${billingCycle}`,
          amount: amount,
          currency: 'INR'
        },
        period: period,
        interval: interval,
        notes: {
          billing_cycle: billingCycle
        }
      })
    })

    // Plan might already exist, that's ok
    if (!planResponse.ok && !planResponse.status.toString().includes('400')) {
      throw new Error('Failed to create plan')
    }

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
        total_count: billingCycle === 'yearly' ? 10 : 120, // 10 years or 10 years
        notes: {
          user_id: userId,
          email: user.user.email,
          billing_cycle: billingCycle
        }
      })
    })

    if (!subscriptionResponse.ok) {
      const error = await subscriptionResponse.text()
      throw new Error(`Subscription creation failed: ${error}`)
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
      shortUrl: subscription.short_url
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