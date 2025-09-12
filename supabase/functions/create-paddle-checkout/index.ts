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

    // Step 2: Use Sandbox API Key
    const sandboxApiKey = 'pdl_sdbx_apikey_01k4ymknze8v39vyck2ew04tgx_QZGHMeN7qY5wm3R8rYnnwP_Ae1'
    
    // Step 3: Use Sandbox Endpoint
    const sandboxEndpoint = 'https://sandbox-api.paddle.com/transactions'
    
    // Use your actual sandbox price IDs
    const priceId = billingCycle === 'monthly' 
      ? 'pri_01k4ymp68j0e6xdvhrkfzkhgkt' // Monthly
      : 'pri_01k4ymq4hvdw53hz7kf5b5kpjk' // Yearly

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

    const response = await fetch(sandboxEndpoint, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${sandboxApiKey}`,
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