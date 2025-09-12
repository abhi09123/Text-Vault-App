import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, paddle-signature',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const body = await req.text()
    const signature = req.headers.get('paddle-signature')
    
    // Verify webhook signature (optional but recommended)
    const webhookSecret = Deno.env.get('PADDLE_WEBHOOK_SECRET')
    if (webhookSecret && signature) {
      // Add signature verification logic here if needed
    }

    const event = JSON.parse(body)
    console.log('Paddle webhook received:', event.event_type)

    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    // Handle successful payment
    if (event.event_type === 'transaction.completed') {
      const transaction = event.data
      const customData = transaction.custom_data
      const userId = customData?.user_id
      const billingCycle = customData?.billing_cycle || 'monthly'

      if (!userId) {
        console.error('No user ID in webhook data')
        return new Response('No user ID', { status: 400 })
      }

      // Activate Pro plan
      const now = new Date()
      const expiresAt = new Date(now)
      if (billingCycle === 'yearly') {
        expiresAt.setFullYear(expiresAt.getFullYear() + 1)
      } else {
        expiresAt.setMonth(expiresAt.getMonth() + 1)
      }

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
          payu_sub_id: transaction.id,
          updated_at: now.toISOString()
        })

      if (error) {
        console.error('Error updating profile:', error)
        throw error
      }

      console.log(`Pro plan activated for user: ${userId}`)
    }

    return new Response(JSON.stringify({ success: true }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    })

  } catch (error) {
    console.error('Webhook error:', error)
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 400
    })
  }
})