import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

// Use environment variables for security
const PAYPAL_CLIENT_ID = Deno.env.get('PAYPAL_CLIENT_ID')
const PAYPAL_CLIENT_SECRET = Deno.env.get('PAYPAL_CLIENT_SECRET')
const PAYPAL_BASE_URL = Deno.env.get('PAYPAL_BASE_URL') || 'https://api-m.paypal.com' // Production URL

const PLAN_IDS = {
  monthly: 'P-2GE31697297939407NCIIVYA',
  yearly: 'P-8RU448347R781225GNCIIWSQ'
}

interface CreateSubscriptionRequest {
  billingCycle: 'monthly' | 'yearly'
  userId: string
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    console.log('PayPal subscription request received')
    
    // Validate environment variables
    if (!PAYPAL_CLIENT_ID || !PAYPAL_CLIENT_SECRET) {
      console.error('Missing PayPal credentials in environment variables')
      throw new Error('PayPal configuration error. Please contact support.')
    }
    
    const { billingCycle, userId }: CreateSubscriptionRequest = await req.json()
    console.log('Request data:', { billingCycle, userId })

    if (!billingCycle || !userId) {
      throw new Error('Missing required fields: billingCycle, userId')
    }

    if (!['monthly', 'yearly'].includes(billingCycle)) {
      throw new Error('Invalid billing cycle. Must be "monthly" or "yearly"')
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

    // Get PayPal access token
    console.log('Getting PayPal access token...')
    console.log('PayPal URL:', PAYPAL_BASE_URL)
    console.log('Client ID length:', PAYPAL_CLIENT_ID.length)
    console.log('Client Secret length:', PAYPAL_CLIENT_SECRET.length)
    
    const authString = `${PAYPAL_CLIENT_ID}:${PAYPAL_CLIENT_SECRET}`
    const encodedAuth = btoa(authString)
    console.log('Auth string length:', authString.length)
    
    const tokenResponse = await fetch(`${PAYPAL_BASE_URL}/v1/oauth2/token`, {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${encodedAuth}`,
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: 'grant_type=client_credentials'
    })

    if (!tokenResponse.ok) {
      const errorText = await tokenResponse.text()
      console.error('PayPal token error:', {
        status: tokenResponse.status,
        statusText: tokenResponse.statusText,
        error: errorText
      })
      throw new Error(`Failed to get PayPal access token: ${tokenResponse.status} - ${errorText}`)
    }

    const tokenData = await tokenResponse.json()
    const accessToken = tokenData.access_token

    // Create PayPal subscription
    const planId = PLAN_IDS[billingCycle]
    const subscriptionData = {
      plan_id: planId,
      subscriber: {
        email_address: user.user.email,
        name: {
          given_name: user.user.email.split('@')[0],
          surname: 'User'
        }
      },
      application_context: {
        brand_name: 'Text Vault App',
        locale: 'en-US',
        shipping_preference: 'NO_SHIPPING',
        user_action: 'SUBSCRIBE_NOW',
        payment_method: {
          payer_selected: 'PAYPAL',
          payee_preferred: 'IMMEDIATE_PAYMENT_REQUIRED'
        },
        return_url: `${req.headers.get('origin') || 'https://textvault.app'}/payment/success`,
        cancel_url: `${req.headers.get('origin') || 'https://textvault.app'}/pricing`
      }
    }

    const subscriptionResponse = await fetch(`${PAYPAL_BASE_URL}/v1/billing/subscriptions`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'PayPal-Request-Id': `${userId}-${Date.now()}`,
        'Prefer': 'return=representation'
      },
      body: JSON.stringify(subscriptionData)
    })

    if (!subscriptionResponse.ok) {
      const errorText = await subscriptionResponse.text()
      console.error('PayPal subscription creation error:', {
        status: subscriptionResponse.status,
        statusText: subscriptionResponse.statusText,
        error: errorText,
        planId: planId,
        userEmail: user.user.email
      })
      
      // Parse PayPal error for better user feedback
      let userFriendlyError = 'Payment processing failed. Please try again.'
      try {
        const errorData = JSON.parse(errorText)
        if (errorData.details && errorData.details.length > 0) {
          userFriendlyError = errorData.details[0].description || userFriendlyError
        } else if (errorData.message) {
          userFriendlyError = errorData.message
        }
      } catch (parseError) {
        console.error('Could not parse PayPal error response:', parseError)
      }
      
      throw new Error(userFriendlyError)
    }

    const subscription = await subscriptionResponse.json()

    // Store subscription in database
    await supabaseClient
      .from('subscriptions')
      .insert({
        user_id: userId,
        razorpay_subscription_id: subscription.id, // Reuse field for PayPal
        razorpay_plan_id: planId, // Reuse field for PayPal
        status: 'pending',
        billing_cycle: billingCycle,
        amount: billingCycle === 'yearly' ? 3600 : 300, // $36 or $3 in cents
        currency: 'USD'
      })

    // Store subscription details in profiles
    const { error: dbError } = await supabaseClient
      .from('profiles')
      .upsert({
        id: userId,
        payment_provider: 'paypal',
        subscription_id: subscription.id,
        billing_cycle: billingCycle,
        payment_status: 'pending',
        updated_at: new Date().toISOString()
      })

    if (dbError) {
      console.error('Database error:', dbError)
      // Don't fail the request, just log the error
    }

    // Find approval URL
    const approvalUrl = subscription.links.find((link: any) => link.rel === 'approve')?.href

    if (!approvalUrl) {
      throw new Error('No approval URL found in PayPal response')
    }

    return new Response(
      JSON.stringify({
        success: true,
        subscriptionId: subscription.id,
        approvalUrl: approvalUrl
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200
      }
    )

  } catch (error) {
    console.error('PayPal subscription creation error:', {
      message: error.message,
      stack: error.stack,
      timestamp: new Date().toISOString()
    })

    // Determine appropriate HTTP status code
    let statusCode = 500
    if (error.message.includes('Missing required fields') ||
        error.message.includes('Invalid billing cycle')) {
      statusCode = 400
    } else if (error.message.includes('User not found')) {
      statusCode = 404
    } else if (error.message.includes('PayPal configuration error')) {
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