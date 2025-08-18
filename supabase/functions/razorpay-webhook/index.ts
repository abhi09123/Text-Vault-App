import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { crypto } from "https://deno.land/std@0.168.0/crypto/mod.ts"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-razorpay-signature',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    const body = await req.text()
    const signature = req.headers.get('x-razorpay-signature')
    const webhookSecret = Deno.env.get('RAZORPAY_WEBHOOK_SECRET')

    // Verify webhook signature
    if (webhookSecret && signature) {
      const expectedSignature = await crypto.subtle.importKey(
        'raw',
        new TextEncoder().encode(webhookSecret),
        { name: 'HMAC', hash: 'SHA-256' },
        false,
        ['sign']
      ).then(key => 
        crypto.subtle.sign('HMAC', key, new TextEncoder().encode(body))
      ).then(signature => 
        Array.from(new Uint8Array(signature))
          .map(b => b.toString(16).padStart(2, '0'))
          .join('')
      )

      if (signature !== expectedSignature) {
        throw new Error('Invalid signature')
      }
    }

    const event = JSON.parse(body)
    console.log('Webhook received:', event.event, JSON.stringify(event, null, 2))

    // Handle payment captured events (one-time payments)
    if (event.event === 'payment.captured') {
      
      const payment = event.payload.payment.entity
      const orderId = payment.order_id
      const paymentId = payment.id
      const amount = payment.amount
      
      console.log('Payment captured:', { orderId, paymentId, amount })
      
      // Find user by order ID in razorpay_orders table
      let userId = null
      const { data: order, error: orderError } = await supabaseClient
        .from('razorpay_orders')
        .select('user_id, billing_cycle')
        .eq('order_id', orderId)
        .single()
      
      if (order?.user_id) {
        userId = order.user_id
        console.log('Found user from order:', userId)
      } else {
        console.log('Order lookup failed:', orderError)
      }
      


      if (!userId) {
        console.log('User not found for payment:', { orderId, paymentId })
        return new Response(JSON.stringify({ error: 'User not found', debug: { orderId, paymentId } }), { status: 400 })
      }

      // Calculate expiry date based on order billing cycle
      const now = new Date()
      const expiresAt = new Date(now)
      const billingCycle = order.billing_cycle || 'monthly'
      
      if (billingCycle === 'yearly') {
        expiresAt.setFullYear(expiresAt.getFullYear() + 1)
      } else {
        expiresAt.setMonth(expiresAt.getMonth() + 1)
      }

      // Activate Pro plan
      const { error } = await supabaseClient
        .from('profiles')
        .upsert({
          id: userId,
          plan: 'pro',
          payment_status: 'active',
          is_active: true,
          sub_started_at: now.toISOString(),
          sub_expires_at: expiresAt.toISOString(),
          billing_cycle: billingCycle,
          payu_sub_id: paymentId,
          updated_at: now.toISOString()
        })

      if (error) throw error

      console.log(`Pro plan activated for user: ${userId}`)
    }

    return new Response(JSON.stringify({ success: true }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    })

  } catch (error) {
    console.error('Webhook error:', error)
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 400,
    })
  }
})