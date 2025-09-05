import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { planType } = await req.json()
    
    // Get auth header
    const authHeader = req.headers.get('Authorization')
    if (!authHeader) {
      throw new Error('No authorization header')
    }

    // Create Supabase client
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      { global: { headers: { Authorization: authHeader } } }
    )

    // Get user
    const { data: { user }, error: userError } = await supabaseClient.auth.getUser()
    if (userError || !user) {
      throw new Error('User not authenticated')
    }

    // Razorpay credentials
    const keyId = Deno.env.get('RAZORPAY_KEY_ID')
    const keySecret = Deno.env.get('RAZORPAY_KEY_SECRET')
    
    if (!keyId || !keySecret) {
      throw new Error('Razorpay credentials not configured')
    }

    // Plan configuration with updated plan ID
    const planConfig = {
      monthly: {
        planId: 'plan_RDwywGCc9ITd0Z', // Updated plan ID for ₹1
        amount: 100, // ₹1 in paise
        currency: 'INR'
      }
    }

    const config = planConfig[planType as keyof typeof planConfig]
    if (!config) {
      throw new Error('Invalid plan type')
    }

    // Create Razorpay subscription
    const subscriptionData = {
      plan_id: config.planId,
      customer_notify: 1,
      total_count: 12, // 12 months
      notes: {
        user_id: user.id,
        plan_type: planType
      }
    }

    const auth = btoa(`${keyId}:${keySecret}`)
    
    const response = await fetch('https://api.razorpay.com/v1/subscriptions', {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${auth}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(subscriptionData)
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error('Razorpay API error:', response.status, errorText)
      throw new Error(`Razorpay API error: ${response.status}`)
    }

    const subscription = await response.json()

    return new Response(
      JSON.stringify({
        subscriptionId: subscription.id,
        planId: subscription.plan_id,
        status: subscription.status,
        keyId: keyId
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      },
    )

  } catch (error) {
    console.error('Error creating Razorpay order:', error)
    return new Response(
      JSON.stringify({ 
        error: error.message || 'Failed to create order',
        details: error.toString()
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      },
    )
  }
})