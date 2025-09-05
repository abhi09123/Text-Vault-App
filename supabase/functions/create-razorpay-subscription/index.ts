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
    
    console.log('🔍 Function Input:', { billingCycle, userId, userEmail, redirectUrl })
    console.log('🔍 Environment Check:', { 
      hasKeyId: !!RAZORPAY_KEY_ID, 
      hasKeySecret: !!RAZORPAY_KEY_SECRET,
      keyIdLength: RAZORPAY_KEY_ID?.length,
      supabaseUrl: !!Deno.env.get('SUPABASE_URL'),
      serviceRoleKey: !!Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
    })
    
    if (!RAZORPAY_KEY_ID || !RAZORPAY_KEY_SECRET) {
      throw new Error('Razorpay credentials not configured')
    }
    
    if (!billingCycle || !userId) {
      throw new Error('Missing required parameters: billingCycle or userId')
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
    
    console.log('🔍 Email Debug:', {
      userEmailFromRequest: userEmail,
      userEmailFromDB: user.user.email,
      userId: userId,
      finalEmail: userEmail || user.user.email
    })

    // Plan IDs
    const PLAN_IDS = {
      monthly: 'plan_RDxT2T9Olng49i', // ₹25 monthly plan
      yearly: 'plan_R1HDxeLrHGw560'   // ₹1500 yearly plan
    }
    
    const planId = PLAN_IDS[billingCycle]
    const amount = billingCycle === 'yearly' ? 150000 : 2500
    
    const authString = `${RAZORPAY_KEY_ID}:${RAZORPAY_KEY_SECRET}`
    const encodedAuth = btoa(authString)

    // Create order for standard checkout
    const orderResponse = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${encodedAuth}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        amount: amount,
        currency: 'INR',
        receipt: `receipt_${userId}_${Date.now()}`,
        notes: {
          user_id: userId,
          email: userEmail || user.user.email,
          billing_cycle: billingCycle,
          plan_id: planId,
          debug_email_source: userEmail ? 'request' : 'database'
        }
      })
    })

    if (!orderResponse.ok) {
      const errorText = await orderResponse.text()
      console.error('Razorpay API Error:', {
        status: orderResponse.status,
        statusText: orderResponse.statusText,
        error: errorText,
        planId,
        billingCycle,
        amount
      })
      throw new Error(`Order creation failed (${orderResponse.status}): ${errorText}`)
    }

    const order = await orderResponse.json()

    return new Response(JSON.stringify({
      success: true,
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: RAZORPAY_KEY_ID,
      userEmail: userEmail || user.user.email,
      redirectUrl: redirectUrl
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