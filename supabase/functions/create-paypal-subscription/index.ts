import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

const PAYPAL_CLIENT_ID = 'Af7iCnKGo2Zv3Azl13TSrOjbkY46jmVw9xaHOl4PPRD8W29PD9Nh_YTUQ1nqaCr2dP2O_SbhbIpW30tW'
const PAYPAL_CLIENT_SECRET = 'EH6TbIw0eUecKaiEexda5wU-L8KweacBgSI_WMmsGu-wenG2cIKfsko3GqmD7OWFRaSkp_Fr8fP3q_2E'
const PAYPAL_BASE_URL = 'https://api-m.sandbox.paypal.com' // Use https://api-m.paypal.com for production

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
    const { billingCycle, userId }: CreateSubscriptionRequest = await req.json()

    if (!billingCycle || !userId) {
      throw new Error('Missing required fields: billingCycle, userId')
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
    const tokenResponse = await fetch(`${PAYPAL_BASE_URL}/v1/oauth2/token`, {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${btoa(`${PAYPAL_CLIENT_ID}:${PAYPAL_CLIENT_SECRET}`)}`,
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: 'grant_type=client_credentials'
    })

    if (!tokenResponse.ok) {
      throw new Error('Failed to get PayPal access token')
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
      throw new Error(`PayPal subscription creation failed: ${errorText}`)
    }

    const subscription = await subscriptionResponse.json()

    // Store subscription details in database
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
    console.error('PayPal subscription creation error:', error)

    return new Response(
      JSON.stringify({
        success: false,
        error: error.message
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500
      }
    )
  }
})