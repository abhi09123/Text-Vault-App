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
    console.log('Request data:', { billingCycle, userId, userEmail })
    
    if (!billingCycle || !userId || !userEmail) {
      throw new Error('Missing required parameters')
    }

    // For sandbox testing - return mock checkout URL
    const mockCheckoutUrl = `https://sandbox-checkout.paddle.com/checkout?vendor=sandbox&product=test_${billingCycle}&email=${encodeURIComponent(userEmail)}&passthrough=${encodeURIComponent(JSON.stringify({ user_id: userId, billing_cycle: billingCycle }))}&success_url=${encodeURIComponent('https://textvault.app/paddle/success')}`

    const result = {
      data: {
        checkout: {
          url: mockCheckoutUrl
        },
        id: `txn_sandbox_${Date.now()}`
      }
    }

    console.log('Returning checkout URL:', result.data.checkout.url)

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