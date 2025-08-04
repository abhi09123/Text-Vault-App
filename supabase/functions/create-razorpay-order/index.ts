import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

// Use environment variables for security
const RAZORPAY_KEY_ID = Deno.env.get('RAZORPAY_KEY_ID')
const RAZORPAY_KEY_SECRET = Deno.env.get('RAZORPAY_KEY_SECRET')

interface CreateOrderRequest {
  amount: number // Amount in paise
  currency: string
  billingCycle: 'monthly' | 'yearly'
  userId: string
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    console.log('Razorpay order creation request received')
    
    // Validate environment variables
    if (!RAZORPAY_KEY_ID || !RAZORPAY_KEY_SECRET) {
      console.error('Missing Razorpay credentials in environment variables')
      throw new Error('Razorpay configuration error. Please contact support.')
    }
    
    const { amount, currency, billingCycle, userId }: CreateOrderRequest = await req.json()
    console.log('Request data:', { amount, currency, billingCycle, userId })

    if (!amount || !currency || !billingCycle || !userId) {
      throw new Error('Missing required fields: amount, currency, billingCycle, userId')
    }

    if (!['monthly', 'yearly'].includes(billingCycle)) {
      throw new Error('Invalid billing cycle. Must be "monthly" or "yearly"')
    }

    if (currency !== 'INR') {
      throw new Error('Razorpay only supports INR currency')
    }

    // Initialize Supabase client
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    // Get user details
    const { data: user, error: userError } = await supabaseClient.auth.admin.getUserById(userId)
    if (userError || !user) {
      throw new Error('User not found')
    }

    // Create Razorpay order
    console.log('Creating Razorpay order...')
    
    const orderData = {
      amount: amount, // Amount in paise
      currency: currency,
      receipt: `rcpt_${Date.now().toString().slice(-8)}`, // Keep under 40 chars
      notes: {
        user_id: userId,
        billing_cycle: billingCycle,
        email: user.user.email
      }
    }

    const authString = `${RAZORPAY_KEY_ID}:${RAZORPAY_KEY_SECRET}`
    const encodedAuth = btoa(authString)
    
    const orderResponse = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${encodedAuth}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(orderData)
    })

    if (!orderResponse.ok) {
      const errorText = await orderResponse.text()
      console.error('Razorpay order creation error:', {
        status: orderResponse.status,
        statusText: orderResponse.statusText,
        error: errorText
      })
      
      // Parse Razorpay error for better user feedback
      let userFriendlyError = 'Payment order creation failed. Please try again.'
      try {
        const errorData = JSON.parse(errorText)
        if (errorData.error && errorData.error.description) {
          userFriendlyError = errorData.error.description
        }
      } catch (parseError) {
        console.error('Could not parse Razorpay error response:', parseError)
      }
      
      throw new Error(userFriendlyError)
    }

    const order = await orderResponse.json()
    console.log('Razorpay order created successfully:', order.id)

    // Store order details in database for verification later
    const { error: dbError } = await supabaseClient
      .from('razorpay_orders')
      .insert({
        order_id: order.id,
        user_id: userId,
        amount: amount,
        currency: currency,
        billing_cycle: billingCycle,
        status: 'created',
        created_at: new Date().toISOString()
      })

    if (dbError) {
      console.error('Database error storing order:', dbError)
      // Don't fail the request, just log the error
    }

    return new Response(
      JSON.stringify({
        success: true,
        orderId: order.id,
        amount: order.amount,
        currency: order.currency
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200
      }
    )

  } catch (error) {
    console.error('Razorpay order creation error:', {
      message: error.message,
      stack: error.stack,
      timestamp: new Date().toISOString()
    })

    // Determine appropriate HTTP status code
    let statusCode = 500
    if (error.message.includes('Missing required fields') || 
        error.message.includes('Invalid billing cycle') ||
        error.message.includes('Razorpay only supports INR')) {
      statusCode = 400
    } else if (error.message.includes('User not found')) {
      statusCode = 404
    } else if (error.message.includes('Razorpay configuration error')) {
      statusCode = 503
    }

    return new Response(
      JSON.stringify({
        success: false,
        error: error.message,
        timestamp: new Date().toISOString()
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: statusCode
      }
    )
  }
})