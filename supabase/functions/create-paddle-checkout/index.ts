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
    
    const paddleApiKey = 'pdl_sdbx_apikey_01jt3bpm61fltrr8ammc13579t_4d3M3f7Lx2kzgPqrBwnXhP_A4c'
    
    if (!billingCycle || !userId || !userEmail) {
      throw new Error('Missing required parameters')
    }

    // Use Paddle Checkout API directly
    const checkoutData = {
      items: [{
        price: {
          description: `Text Vault Pro - ${billingCycle}`,
          name: `Text Vault Pro - ${billingCycle}`,
          billing_cycle: {
            interval: billingCycle === 'yearly' ? 'year' : 'month',
            frequency: 1
          },
          unit_price: {
            amount: billingCycle === 'yearly' ? '1500' : '300',
            currency_code: 'USD'
          },
          tax_mode: 'account_setting'
        },
        quantity: 1
      }],
      customer: {
        email: userEmail
      },
      custom_data: {
        user_id: userId,
        billing_cycle: billingCycle
      },
      checkout: {
        url: 'http://localhost:3000/paddle/success'
      }
    }

    const response = await fetch('https://sandbox-api.paddle.com/transactions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${paddleApiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(checkoutData)
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error('Paddle API error:', response.status, errorText)
      throw new Error(`Paddle API error: ${response.status}`)
    }

    const result = await response.json()

    return new Response(JSON.stringify({
      success: true,
      checkoutUrl: result.data.checkout.url,
      transactionId: result.data.id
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