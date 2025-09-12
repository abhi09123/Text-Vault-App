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
    console.log('🚀 Starting checkout process')
    const { billingCycle, userId, userEmail } = await req.json()
    console.log('📝 Request data:', { billingCycle, userId, userEmail })
    
    if (!billingCycle || !userId || !userEmail) {
      throw new Error('Missing required parameters')
    }

    // For now, return a direct Paddle checkout URL to bypass API issues
    const priceId = billingCycle === 'monthly' 
      ? 'pri_01k4yf85cheqzyffe6mn8gcca5'
      : 'pri_01k4yfbz5weh62fedtwbaf006p'

    const checkoutUrl = `https://checkout.paddle.com/checkout?seller=37855&items[0][price_id]=${priceId}&items[0][quantity]=1&customer_email=${encodeURIComponent(userEmail)}&custom_data[user_id]=${userId}&custom_data[billing_cycle]=${billingCycle}&success_url=${encodeURIComponent('https://textvault.app/paddle/success')}`

    console.log('✅ Generated checkout URL')
    
    return new Response(JSON.stringify({
      success: true,
      checkoutUrl: checkoutUrl,
      transactionId: `txn_direct_${Date.now()}`
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    })

  } catch (error) {
    console.error('❌ Checkout error:', error.message, error.stack)
    return new Response(JSON.stringify({
      success: false,
      error: error.message,
      debug: {
        timestamp: new Date().toISOString(),
        function: 'create-paddle-checkout'
      }
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200
    })
  }
})