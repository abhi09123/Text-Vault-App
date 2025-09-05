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

    // Handle subscription events
    if (event.event === 'subscription.activated' || 
        event.event === 'subscription.charged' ||
        event.event === 'subscription.completed') {
      
      const subscription = event.payload.subscription.entity
      const subscriptionId = subscription.id
      const planId = subscription.plan_id
      const status = subscription.status
      let userId = subscription.notes?.user_id
      const billingCycle = subscription.notes?.billing_cycle || 'monthly'
      
      console.log('Subscription event:', { subscriptionId, planId, status, userId, billingCycle })
      


      if (!userId) {
        // Try to find user by subscription ID in database
        const { data: subRecord } = await supabaseClient
          .from('subscriptions')
          .select('user_id, billing_cycle')
          .eq('razorpay_subscription_id', subscriptionId)
          .single()
        
        if (subRecord?.user_id) {
          userId = subRecord.user_id
          console.log('Found user from subscription record:', userId)
        } else {
          console.log('User not found for subscription:', { subscriptionId, planId })
          return new Response(JSON.stringify({ error: 'User not found', debug: { subscriptionId, planId } }), { status: 400 })
        }
      }

      // Calculate expiry date based on subscription billing cycle
      const now = new Date()
      const expiresAt = new Date(now)
      
      if (billingCycle === 'yearly') {
        expiresAt.setFullYear(expiresAt.getFullYear() + 1)
      } else {
        expiresAt.setMonth(expiresAt.getMonth() + 1)
      }

      // Update subscription record
      await supabaseClient
        .from('subscriptions')
        .upsert({
          user_id: userId,
          razorpay_subscription_id: subscriptionId,
          razorpay_plan_id: planId,
          status: status,
          billing_cycle: billingCycle,
          amount: planId === 'plan_R1HDxeLrHGw560' ? 150000 : 2500, // ₹1500 or ₹25 in paise
          currency: 'INR',
          current_start: now.toISOString(),
          current_end: expiresAt.toISOString(),
          updated_at: now.toISOString()
        })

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
      status: 200
    })

  } catch (error) {
    console.error('Webhook error:', error)
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 400
    })
  }
})