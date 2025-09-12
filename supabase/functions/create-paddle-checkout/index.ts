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

    // For testing - create a mock payment page that auto-redirects to success
    const mockPaymentUrl = `data:text/html,<html><body><h2>Mock Payment - ${billingCycle} Plan</h2><p>Email: ${userEmail}</p><p>Amount: $${billingCycle === 'yearly' ? '15' : '3'}</p><button onclick="window.location.href='http://localhost:3000/paddle/success?user_id=${userId}&billing_cycle=${billingCycle}'">Complete Payment</button></body></html>`

    const result = {
      data: {
        checkout: {
          url: mockPaymentUrl
        },
        id: `txn_mock_${Date.now()}`
      }
    }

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