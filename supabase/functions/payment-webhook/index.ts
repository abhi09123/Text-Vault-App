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
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    const { provider, subscription_id, user_id, billing_cycle, amount, currency } = await req.json()

    // Calculate subscription expiry
    const now = new Date()
    const expiresAt = new Date(now)
    if (billing_cycle === 'yearly') {
      expiresAt.setFullYear(expiresAt.getFullYear() + 1)
    } else {
      expiresAt.setMonth(expiresAt.getMonth() + 1)
    }

    // Update profile to Pro with active status
    const { error: profileError } = await supabaseClient
      .from('profiles')
      .upsert({
        id: user_id,
        plan: 'pro',
        payment_status: 'active',
        is_active: true,
        sub_started_at: now.toISOString(),
        sub_expires_at: expiresAt.toISOString(),
        billing_cycle,
        updated_at: now.toISOString()
      })

    if (profileError) throw profileError

    // Record payment
    const { error: paymentError } = await supabaseClient
      .from('payments')
      .insert({
        user_id,
        provider,
        provider_payment_id: subscription_id,
        subscription_id,
        amount: parseFloat(amount),
        currency,
        status: 'completed',
        billing_cycle
      })

    if (paymentError) throw paymentError

    return new Response(JSON.stringify({ success: true }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    })

  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 400,
    })
  }
})