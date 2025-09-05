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
    const { billingCycle, userId } = await req.json()
    
    // Check environment variables
    const keyId = Deno.env.get('RAZORPAY_KEY_ID')
    const keySecret = Deno.env.get('RAZORPAY_KEY_SECRET')
    
    if (!keyId || !keySecret) {
      throw new Error('Missing Razorpay credentials')
    }
    
    if (!billingCycle || !userId) {
      throw new Error('Missing parameters')
    }

    // Simple order creation without Supabase calls
    const amount = billingCycle === 'yearly' ? 150000 : 2500
    const auth = btoa(`${keyId}:${keySecret}`)
    
    const orderResponse = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${auth}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        amount,
        currency: 'INR',
        receipt: `receipt_${Date.now()}`
      })
    })

    if (!orderResponse.ok) {
      throw new Error(`Razorpay error: ${orderResponse.status}`)
    }

    const order = await orderResponse.json()

    return new Response(JSON.stringify({
      success: true,
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId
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