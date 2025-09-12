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

    // Get API key from environment
    const paddleApiKey = Deno.env.get('PADDLE_API_KEY')
    if (!paddleApiKey) {
      throw new Error('PADDLE_API_KEY environment variable not set')
    }
    
    // Sandbox endpoint
    const sandboxEndpoint = 'https://sandbox-api.paddle.com/transactions'
    
    // Price IDs from environment or fallback to hardcoded
    const monthlyPriceId = Deno.env.get('PADDLE_MONTHLY_PRICE_ID') || 'pri_01k4ymp68j0e6xdvhrkfzkhgkt'
    const yearlyPriceId = Deno.env.get('PADDLE_YEARLY_PRICE_ID') || 'pri_01k4ymq4hvdw53hz7kf5b5kpjk'
    
    const priceId = billingCycle === 'monthly' ? monthlyPriceId : yearlyPriceId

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
      collection_mode: 'automatic',
      checkout: {
        settings: {
          success_url: `${req.headers.get('origin') || 'https://textvault.app'}/paddle-success`,
          cancel_url: `${req.headers.get('origin') || 'https://textvault.app'}/pricing`
        }
      }
    }

    const response = await fetch(sandboxEndpoint, {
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