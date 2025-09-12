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
    const { billingCycle, userId, userEmail } = await req.json()
    
    if (!billingCycle || !userId || !userEmail) {
      throw new Error('Missing required parameters')
    }

    const paddleApiKey = 'pdl_sdbx_apikey_01jt3bpm61fltrr8ammc13579t_4d3M3f7Lx2kzgPqrBwnXhP_A4c'
    const priceId = billingCycle === 'monthly' 
      ? 'pri_01k4yf85cheqzyffe6mn8gcca5'
      : 'pri_01k4yfbz5weh62fedtwbaf006p'

    // Create transaction using Paddle Billing API
    const transactionData = {
      items: [{
        price_id: priceId,
        quantity: 1
      }],
      customer: {
        email: userEmail
      },
      custom_data: {
        user_id: userId,
        billing_cycle: billingCycle
      },
      collection_mode: 'automatic'
    }

    const response = await fetch('https://sandbox-api.paddle.com/transactions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${paddleApiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(transactionData)
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error('Paddle API error:', response.status, errorText)
      throw new Error(`Paddle API error: ${response.status}`)
    }

    const transaction = await response.json()

    return new Response(JSON.stringify({
      success: true,
      checkoutUrl: transaction.data.checkout.url,
      transactionId: transaction.data.id
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    })

  } catch (error) {
    console.error('Checkout error:', error.message)
    return new Response(JSON.stringify({
      success: false,
      error: error.message
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500
    })
  }
})