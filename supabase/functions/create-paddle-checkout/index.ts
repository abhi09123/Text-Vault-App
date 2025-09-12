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
    const { billingCycle, userId, userEmail } = await req.json()
    
    const paddleApiKey = Deno.env.get('PADDLE_API_KEY') || 'pdl_sdbx_apikey_01jt3bpm61fltrr8ammc13579t_4d3M3f7Lx2kzgPqrBwnXhP_A4c'
    if (!paddleApiKey) {
      throw new Error('Paddle API key not configured')
    }
    
    if (!billingCycle || !userId) {
      throw new Error('Missing parameters')
    }

    // Create simple checkout without predefined prices
    const amount = billingCycle === 'yearly' ? 1500 : 300 // $15/year or $3/month in cents
    
    // Create Paddle checkout session (sandbox)
    const checkoutResponse = await fetch('https://sandbox-api.paddle.com/transactions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${paddleApiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        items: [{
          price: {
            description: `Text Vault Pro - ${billingCycle}`,
            name: `Pro Plan (${billingCycle})`,
            billing_cycle: {
              interval: billingCycle === 'yearly' ? 'year' : 'month',
              frequency: 1
            },
            trial_period: null,
            tax_mode: 'account_setting',
            unit_price: {
              amount: amount.toString(),
              currency_code: 'USD'
            }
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
          url: `${Deno.env.get('SITE_URL') || 'http://localhost:3000'}/paddle/success`
        }
      })
    })

    if (!checkoutResponse.ok) {
      const errorText = await checkoutResponse.text()
      throw new Error(`Paddle API error: ${checkoutResponse.status} - ${errorText}`)
    }

    const checkout = await checkoutResponse.json()

    return new Response(JSON.stringify({
      success: true,
      checkoutUrl: checkout.data.checkout.url,
      transactionId: checkout.data.id
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    })

  } catch (error) {
    console.error('Paddle checkout error:', error)
    return new Response(JSON.stringify({
      success: false,
      error: error.message
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 400
    })
  }
})