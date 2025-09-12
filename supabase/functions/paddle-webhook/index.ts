import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const payload = await req.json()
    console.log('Paddle webhook received:', payload.event_type)

    // Step 5: Handle sandbox webhook events
    if (payload.event_type === 'transaction.completed') {
      const transaction = payload.data
      const customData = transaction.custom_data
      
      if (customData?.user_id) {
        // Initialize Supabase client
        const supabase = createClient(
          Deno.env.get('SUPABASE_URL') ?? '',
          Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
        )

        // Activate Pro plan
        const now = new Date()
        const expiresAt = customData.billing_cycle === 'yearly' 
          ? new Date(now.getTime() + (365 * 24 * 60 * 60 * 1000))
          : new Date(now.getTime() + (30 * 24 * 60 * 60 * 1000))

        const { error } = await supabase
          .from('profiles')
          .update({
            plan: 'pro',
            payment_status: 'active',
            billing_cycle: customData.billing_cycle,
            sub_started_at: now.toISOString(),
            sub_expires_at: expiresAt.toISOString(),
            is_active: true,
            updated_at: now.toISOString()
          })
          .eq('id', customData.user_id)

        if (error) {
          console.error('Error updating profile:', error)
          throw error
        }

        console.log('Pro plan activated for user:', customData.user_id)
      }
    }

    return new Response(JSON.stringify({ success: true }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    })

  } catch (error) {
    console.error('Webhook error:', error.message)
    return new Response(JSON.stringify({
      success: false,
      error: error.message
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500
    })
  }
})