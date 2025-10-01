import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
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
    const { action, userId } = await req.json()
    
    // Create admin client with service role key
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    if (action === 'activatePro') {
      const now = new Date()
      const expiresAt = new Date(now.getTime() + 30*24*60*60*1000)
      
      // Admin manual activation - different from Paddle webhook
      const { error } = await supabaseAdmin.from('profiles').upsert({
        id: userId,
        plan: 'pro',
        payment_status: 'active',
        is_active: true,
        sub_started_at: now.toISOString(),
        sub_expires_at: expiresAt.toISOString(),
        billing_cycle: 'monthly',
        payment_provider: 'admin_manual', // Different from 'paddle'
        messages_count: 0,
        daily_messages_count: 0,
        monthly_ocr_count: 0,
        ocr_count: 0,
        daily_ocr_count: 0,
        trial_used: false,
        trial_warning_sent: false
      })
      
      if (error) throw error
      
      return new Response(
        JSON.stringify({ success: true }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }
    
    if (action === 'deleteUser') {
      const { error } = await supabaseAdmin.auth.admin.deleteUser(userId)
      if (error) throw error
      
      return new Response(
        JSON.stringify({ success: true }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    return new Response(
      JSON.stringify({ error: 'Invalid action' }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
    )
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
    )
  }
})