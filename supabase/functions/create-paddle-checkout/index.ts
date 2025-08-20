import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { priceId, userEmail, userId, billingCycle } = await req.json()
    
    console.log('Creating Paddle checkout:', { priceId, userEmail, userId, billingCycle })
    
    // Test: Return a fake checkout URL to see if frontend works
    if (priceId === 'test') {
      return new Response(
        JSON.stringify({
          success: true,
          checkoutUrl: 'https://checkout.paddle.com/test-url'
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 200,
        }
      )
    }

    // Paddle API credentials
    const paddleApiKey = Deno.env.get('PADDLE_API_KEY')
    if (!paddleApiKey) {
      throw new Error('Paddle API key not configured')
    }

    // Create checkout session via Paddle API
    const checkoutData = {
      items: [
        {
          price_id: priceId,
          quantity: 1
        }
      ],
      customer_email: userEmail,
      custom_data: {
        user_id: userId,
        billing_cycle: billingCycle
      },
      return_url: `${req.headers.get('origin')}/dashboard?payment=success`,
      success_url: `${req.headers.get('origin')}/dashboard?payment=success`,
      cancel_url: `${req.headers.get('origin')}/pricing?payment=cancelled`,
      discount_id: null
    }

    console.log('Sending to Paddle API:', checkoutData)

    const response = await fetch('https://api.paddle.com/checkout-sessions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${paddleApiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(checkoutData)
    })

    const result = await response.json()
    console.log('Paddle API response:', result)

    if (!response.ok) {
      throw new Error(`Paddle API error: ${result.error?.detail || 'Unknown error'}`)
    }

    // Return checkout URL
    return new Response(
      JSON.stringify({
        success: true,
        checkoutUrl: result.data.url || result.data.checkout?.url
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    )

  } catch (error) {
    console.error('Paddle checkout error:', error)
    
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message || 'Failed to create checkout'
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      }
    )
  }
})