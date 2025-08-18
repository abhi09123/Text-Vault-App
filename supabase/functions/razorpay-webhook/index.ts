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

    // Handle subscription activated/charged events
    if (event.event === 'subscription.activated' || 
        event.event === 'subscription.charged' ||
        event.event === 'payment.captured') {
      
      const payload = event.payload
      const subscriptionId = payload.subscription?.entity?.id || payload.payment?.entity?.id
      const customerId = payload.subscription?.entity?.customer_id || payload.payment?.entity?.email
      
      // Find user by order notes or payment entity
      let userId = null
      const email = payload.payment?.entity?.email || payload.payment?.entity?.notes?.email
      const userIdFromNotes = payload.payment?.entity?.notes?.user_id
      const orderId = payload.payment?.entity?.order_id
      
      console.log('Looking for user with:', { email, userIdFromNotes, orderId })
      
      if (userIdFromNotes) {
        userId = userIdFromNotes
        console.log('Found user from notes:', userId)
      } else if (orderId) {
        // Look up by order ID in razorpay_orders table first
        const { data: order, error: orderError } = await supabaseClient
          .from('razorpay_orders')
          .select('user_id')
          .eq('order_id', orderId)
          .single()
        
        if (order?.user_id) {
          userId = order.user_id
          console.log('Found user from order:', userId)
        } else {
          console.log('Order lookup failed:', orderError)
        }
      } else if (email) {
        const { data: user } = await supabaseClient.auth.admin.getUserByEmail(email)
        userId = user?.id
        console.log('Found user from email:', userId)
      }

      if (!userId) {
        console.log('User not found for payment:', { subscriptionId, email, orderId, userIdFromNotes })
        return new Response(JSON.stringify({ error: 'User not found', debug: { subscriptionId, email, orderId, userIdFromNotes } }), { status: 400 })
      }

      // Calculate expiry date
      const now = new Date()
      const expiresAt = new Date(now)
      const billingCycle = payload.subscription?.entity?.plan_id?.includes('yearly') ? 'yearly' : 'monthly'
      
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
          payu_sub_id: subscriptionId,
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