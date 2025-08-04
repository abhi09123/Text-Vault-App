import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

const PAYPAL_CLIENT_ID = 'Af7iCnKGo2Zv3Azl13TSrOjbkY46jmVw9xaHOl4PPRD8W29PD9Nh_YTUQ1nqaCr2dP2O_SbhbIpW30tW'
const PAYPAL_CLIENT_SECRET = 'EH6TbIw0eUecKaiEexda5wU-L8KweacBgSI_WMmsGu-wenG2cIKfsko3GqmD7OWFRaSkp_Fr8fP3q_2E'
const PAYPAL_BASE_URL = 'https://api-m.sandbox.paypal.com' // Use https://api-m.paypal.com for production

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const webhookEvent = await req.json()
    console.log('PayPal webhook received:', webhookEvent.event_type)

    // Initialize Supabase client
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    // Handle different webhook events
    switch (webhookEvent.event_type) {
      case 'BILLING.SUBSCRIPTION.ACTIVATED':
        await handleSubscriptionActivated(webhookEvent, supabaseClient)
        break
      
      case 'BILLING.SUBSCRIPTION.CANCELLED':
        await handleSubscriptionCancelled(webhookEvent, supabaseClient)
        break
      
      case 'PAYMENT.SALE.COMPLETED':
        await handlePaymentCompleted(webhookEvent, supabaseClient)
        break
      
      case 'PAYMENT.SALE.DENIED':
      case 'BILLING.SUBSCRIPTION.PAYMENT.FAILED':
        await handlePaymentFailed(webhookEvent, supabaseClient)
        break
      
      default:
        console.log(`Unhandled webhook event: ${webhookEvent.event_type}`)
    }

    return new Response(
      JSON.stringify({ success: true }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200
      }
    )

  } catch (error) {
    console.error('PayPal webhook error:', error)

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

async function handleSubscriptionActivated(webhookEvent: any, supabaseClient: any) {
  const subscriptionId = webhookEvent.resource.id
  const subscriberEmail = webhookEvent.resource.subscriber?.email_address

  if (!subscriberEmail) {
    throw new Error('No subscriber email found in webhook')
  }

  // Find user by email
  const { data: user, error: userError } = await supabaseClient.auth.admin.listUsers()
  if (userError) throw userError

  const targetUser = user.users.find((u: any) => u.email === subscriberEmail)
  if (!targetUser) {
    throw new Error(`User not found for email: ${subscriberEmail}`)
  }

  // Calculate subscription dates
  const now = new Date()
  const billingCycle = webhookEvent.resource.billing_info?.cycle_executions?.[0]?.tenure_type === 'REGULAR' ? 'monthly' : 'yearly'
  const expiresAt = new Date(now)
  
  if (billingCycle === 'yearly') {
    expiresAt.setFullYear(expiresAt.getFullYear() + 1)
  } else {
    expiresAt.setMonth(expiresAt.getMonth() + 1)
  }

  // Update user profile
  const { error: updateError } = await supabaseClient
    .from('profiles')
    .upsert({
      id: targetUser.id,
      plan: 'pro',
      payment_status: 'active',
      payment_provider: 'paypal',
      subscription_id: subscriptionId,
      billing_cycle: billingCycle,
      sub_started_at: now.toISOString(),
      sub_expires_at: expiresAt.toISOString(),
      is_active: true,
      updated_at: now.toISOString()
    })

  if (updateError) throw updateError

  // Record payment
  const amount = billingCycle === 'yearly' ? 36 : 3
  const { error: paymentError } = await supabaseClient
    .from('payments')
    .insert({
      user_id: targetUser.id,
      provider: 'paypal',
      provider_payment_id: webhookEvent.resource.id,
      subscription_id: subscriptionId,
      amount: amount,
      currency: 'USD',
      status: 'completed',
      billing_cycle: billingCycle
    })

  if (paymentError) {
    console.error('Payment record error:', paymentError)
  }

  console.log(`Subscription activated for user: ${subscriberEmail}`)
}

async function handleSubscriptionCancelled(webhookEvent: any, supabaseClient: any) {
  const subscriptionId = webhookEvent.resource.id

  // Find user by subscription ID
  const { data: profile, error: profileError } = await supabaseClient
    .from('profiles')
    .select('*')
    .eq('subscription_id', subscriptionId)
    .single()

  if (profileError || !profile) {
    throw new Error(`Profile not found for subscription: ${subscriptionId}`)
  }

  // Update user profile to free plan
  const { error: updateError } = await supabaseClient
    .from('profiles')
    .update({
      plan: 'free',
      payment_status: 'cancelled',
      is_active: false,
      updated_at: new Date().toISOString()
    })
    .eq('id', profile.id)

  if (updateError) throw updateError

  console.log(`Subscription cancelled for user: ${profile.id}`)
}

async function handlePaymentCompleted(webhookEvent: any, supabaseClient: any) {
  const billingAgreementId = webhookEvent.resource.billing_agreement_id
  const amount = parseFloat(webhookEvent.resource.amount.total)

  if (!billingAgreementId) return

  // Find user by subscription ID
  const { data: profile, error: profileError } = await supabaseClient
    .from('profiles')
    .select('*')
    .eq('subscription_id', billingAgreementId)
    .single()

  if (profileError || !profile) {
    console.log(`Profile not found for billing agreement: ${billingAgreementId}`)
    return
  }

  // Record successful payment
  const { error: paymentError } = await supabaseClient
    .from('payments')
    .insert({
      user_id: profile.id,
      provider: 'paypal',
      provider_payment_id: webhookEvent.resource.id,
      subscription_id: billingAgreementId,
      amount: amount,
      currency: webhookEvent.resource.amount.currency,
      status: 'completed',
      billing_cycle: profile.billing_cycle
    })

  if (paymentError) {
    console.error('Payment record error:', paymentError)
  }

  console.log(`Payment completed for user: ${profile.id}, amount: ${amount}`)
}

async function handlePaymentFailed(webhookEvent: any, supabaseClient: any) {
  const billingAgreementId = webhookEvent.resource.billing_agreement_id || webhookEvent.resource.id

  if (!billingAgreementId) return

  // Find user by subscription ID
  const { data: profile, error: profileError } = await supabaseClient
    .from('profiles')
    .select('*')
    .eq('subscription_id', billingAgreementId)
    .single()

  if (profileError || !profile) {
    console.log(`Profile not found for billing agreement: ${billingAgreementId}`)
    return
  }

  // Record failed payment
  const { error: paymentError } = await supabaseClient
    .from('payments')
    .insert({
      user_id: profile.id,
      provider: 'paypal',
      provider_payment_id: webhookEvent.resource.id,
      subscription_id: billingAgreementId,
      amount: 0,
      currency: 'USD',
      status: 'failed',
      billing_cycle: profile.billing_cycle
    })

  if (paymentError) {
    console.error('Payment record error:', paymentError)
  }

  console.log(`Payment failed for user: ${profile.id}`)
}