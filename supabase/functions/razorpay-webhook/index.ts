import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { createHash, createHmac } from "https://deno.land/std@0.168.0/node/crypto.ts"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-razorpay-signature',
}

// Use environment variables for security
const RAZORPAY_WEBHOOK_SECRET = Deno.env.get('RAZORPAY_WEBHOOK_SECRET')

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const webhookSignature = req.headers.get('x-razorpay-signature')
    const webhookBody = await req.text()
    
    console.log('Razorpay webhook received')

    // Validate webhook signature
    if (!RAZORPAY_WEBHOOK_SECRET) {
      console.error('Missing Razorpay webhook secret')
      throw new Error('Webhook configuration error')
    }

    if (!webhookSignature) {
      throw new Error('Missing webhook signature')
    }

    // Verify webhook signature
    const expectedSignature = createHmac('sha256', RAZORPAY_WEBHOOK_SECRET)
      .update(webhookBody)
      .digest('hex')

    if (webhookSignature !== expectedSignature) {
      console.error('Invalid webhook signature')
      throw new Error('Invalid webhook signature')
    }

    const webhookEvent = JSON.parse(webhookBody)
    console.log('Razorpay webhook event:', webhookEvent.event)

    // Initialize Supabase client
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    // Handle different webhook events
    switch (webhookEvent.event) {
      case 'payment.captured':
        await handlePaymentCaptured(webhookEvent, supabaseClient)
        break
      
      case 'payment.failed':
        await handlePaymentFailed(webhookEvent, supabaseClient)
        break
      
      case 'order.paid':
        await handleOrderPaid(webhookEvent, supabaseClient)
        break
      
      default:
        console.log(`Unhandled webhook event: ${webhookEvent.event}`)
    }

    return new Response(
      JSON.stringify({ success: true }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200
      }
    )

  } catch (error) {
    console.error('Razorpay webhook error:', {
      message: error.message,
      stack: error.stack,
      timestamp: new Date().toISOString()
    })

    return new Response(
      JSON.stringify({
        success: false,
        error: error.message,
        timestamp: new Date().toISOString()
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500
      }
    )
  }
})

async function handlePaymentCaptured(webhookEvent: any, supabaseClient: any) {
  const payment = webhookEvent.payload.payment.entity
  const orderId = payment.order_id
  const paymentId = payment.id
  const amount = payment.amount / 100 // Convert from paise to rupees

  console.log('Processing payment captured:', {
    paymentId,
    orderId,
    amount,
    timestamp: new Date().toISOString()
  })

  // Find the order in our database
  const { data: orderData, error: orderError } = await supabaseClient
    .from('razorpay_orders')
    .select('*')
    .eq('order_id', orderId)
    .single()

  if (orderError || !orderData) {
    console.error('Order not found:', orderId)
    throw new Error(`Order not found: ${orderId}`)
  }

  // Get user details
  const { data: user, error: userError } = await supabaseClient.auth.admin.getUserById(orderData.user_id)
  if (userError || !user) {
    throw new Error('User not found')
  }

  // Calculate subscription dates
  const now = new Date()
  const expiresAt = new Date(now)
  
  if (orderData.billing_cycle === 'yearly') {
    expiresAt.setFullYear(expiresAt.getFullYear() + 1)
  } else {
    expiresAt.setMonth(expiresAt.getMonth() + 1)
  }

  // Update user profile to Pro
  const { error: updateError } = await supabaseClient
    .from('profiles')
    .upsert({
      id: orderData.user_id,
      plan: 'pro',
      payment_status: 'active',
      payment_provider: 'razorpay',
      subscription_id: paymentId,
      billing_cycle: orderData.billing_cycle,
      sub_started_at: now.toISOString(),
      sub_expires_at: expiresAt.toISOString(),
      is_active: true,
      updated_at: now.toISOString()
    })

  if (updateError) {
    console.error('Profile update error:', updateError)
    throw updateError
  }

  // Record payment
  const { error: paymentError } = await supabaseClient
    .from('payments')
    .insert({
      user_id: orderData.user_id,
      provider: 'razorpay',
      provider_payment_id: paymentId,
      subscription_id: paymentId,
      amount: amount,
      currency: 'INR',
      status: 'completed',
      billing_cycle: orderData.billing_cycle
    })

  if (paymentError) {
    console.error('Payment record error:', paymentError)
  }

  // Update order status
  await supabaseClient
    .from('razorpay_orders')
    .update({
      status: 'paid',
      payment_id: paymentId,
      updated_at: new Date().toISOString()
    })
    .eq('order_id', orderId)

  console.log(`Payment captured successfully:`, {
    userId: orderData.user_id,
    email: user.user.email,
    paymentId,
    billingCycle: orderData.billing_cycle,
    amount
  })
}

async function handlePaymentFailed(webhookEvent: any, supabaseClient: any) {
  const payment = webhookEvent.payload.payment.entity
  const orderId = payment.order_id
  const paymentId = payment.id

  console.log('Processing payment failed:', {
    paymentId,
    orderId,
    timestamp: new Date().toISOString()
  })

  // Find the order in our database
  const { data: orderData, error: orderError } = await supabaseClient
    .from('razorpay_orders')
    .select('*')
    .eq('order_id', orderId)
    .single()

  if (orderError || !orderData) {
    console.log(`Order not found for failed payment: ${orderId}`)
    return
  }

  // Record failed payment
  const { error: paymentError } = await supabaseClient
    .from('payments')
    .insert({
      user_id: orderData.user_id,
      provider: 'razorpay',
      provider_payment_id: paymentId,
      subscription_id: paymentId,
      amount: 0,
      currency: 'INR',
      status: 'failed',
      billing_cycle: orderData.billing_cycle
    })

  if (paymentError) {
    console.error('Failed payment record error:', paymentError)
  }

  // Update order status
  await supabaseClient
    .from('razorpay_orders')
    .update({
      status: 'failed',
      payment_id: paymentId,
      updated_at: new Date().toISOString()
    })
    .eq('order_id', orderId)

  console.log(`Payment failed recorded for user: ${orderData.user_id}`)
}

async function handleOrderPaid(webhookEvent: any, supabaseClient: any) {
  // This is similar to payment.captured but for order-level events
  const order = webhookEvent.payload.order.entity
  console.log('Order paid event received:', order.id)
  
  // You can add additional order-level processing here if needed
}