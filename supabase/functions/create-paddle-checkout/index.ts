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
    console.log('🔍 Paddle checkout request received')
    
    const { billingCycle, userId, userEmail } = await req.json()
    
    console.log('📝 Request data:', { billingCycle, userId, userEmail })
    
    const paddleApiKey = Deno.env.get('PADDLE_API_KEY') || 'pdl_sdbx_apikey_01jt3bpm61fltrr8ammc13579t_4d3M3f7Lx2kzgPqrBwnXhP_A4c'
    if (!paddleApiKey) {
      throw new Error('Paddle API key not configured')
    }
    
    if (!billingCycle || !userId) {
      throw new Error(`Missing parameters: billingCycle=${billingCycle}, userId=${userId}`)
    }

    // Create simple checkout without predefined prices
    const amount = billingCycle === 'yearly' ? 1500 : 300 // $15/year or $3/month in cents
    
    // First create a product and price, then create checkout
    const productResponse = await fetch('https://sandbox-api.paddle.com/products', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${paddleApiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        name: `Text Vault Pro - ${billingCycle}`,
        description: `Text Vault Pro subscription - ${billingCycle} billing`,
        tax_category: 'standard'
      })
    })
    
    if (!productResponse.ok) {
      const errorText = await productResponse.text()
      console.error('❌ Product creation failed:', errorText)
      throw new Error(`Product creation failed: ${productResponse.status} - ${errorText}`)
    }
    
    const product = await productResponse.json()
    console.log('✅ Product created:', product.data.id)
    
    // Create price for the product
    const priceResponse = await fetch('https://sandbox-api.paddle.com/prices', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${paddleApiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        description: `${billingCycle} subscription`,
        product_id: product.data.id,
        unit_price: {
          amount: amount.toString(),
          currency_code: 'USD'
        },
        billing_cycle: {
          interval: billingCycle === 'yearly' ? 'year' : 'month',
          frequency: 1
        }
      })
    })
    
    if (!priceResponse.ok) {
      const errorText = await priceResponse.text()
      console.error('❌ Price creation failed:', errorText)
      throw new Error(`Price creation failed: ${priceResponse.status} - ${errorText}`)
    }
    
    const price = await priceResponse.json()
    console.log('✅ Price created:', price.data.id)
    
    // Create transaction with the price
    const checkoutResponse = await fetch('https://sandbox-api.paddle.com/transactions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${paddleApiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        items: [{
          price_id: price.data.id,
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

    console.log('📡 Paddle API response status:', checkoutResponse.status)
    
    if (!checkoutResponse.ok) {
      const errorText = await checkoutResponse.text()
      console.error('❌ Paddle API error:', {
        status: checkoutResponse.status,
        statusText: checkoutResponse.statusText,
        error: errorText
      })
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
    console.error('❌ Paddle checkout error:', {
      message: error.message,
      stack: error.stack,
      timestamp: new Date().toISOString()
    })
    return new Response(JSON.stringify({
      success: false,
      error: error.message,
      debug: {
        timestamp: new Date().toISOString(),
        function: 'create-paddle-checkout'
      }
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 400
    })
  }
})