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

    // Get users whose trial expires in 2 days and haven't been notified
    const twoDaysFromNow = new Date()
    twoDaysFromNow.setDate(twoDaysFromNow.getDate() + 2)
    const targetDate = twoDaysFromNow.toISOString().split('T')[0]

    const { data: expiringUsers, error } = await supabaseClient
      .from('profiles')
      .select('id, email, name, sub_expires_at')
      .eq('plan', 'free')
      .eq('payment_status', 'trial')
      .gte('sub_expires_at', `${targetDate}T00:00:00`)
      .lt('sub_expires_at', `${targetDate}T23:59:59`)
      .is('trial_warning_sent', false)

    if (error) throw error

    let emailsSent = 0

    for (const user of expiringUsers || []) {
      try {
        // Send trial expiry email
        const emailResponse = await fetch(`${Deno.env.get('SUPABASE_URL')}/functions/v1/send-email`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')}`
          },
          body: JSON.stringify({
            type: 'trial_expiry',
            email: user.email,
            data: {
              name: user.name || user.email.split('@')[0],
              daysLeft: 2,
              upgradeUrl: 'https://textvault.app/pricing'
            }
          })
        })

        if (emailResponse.ok) {
          // Mark user as notified
          await supabaseClient
            .from('profiles')
            .update({ trial_warning_sent: true })
            .eq('id', user.id)
          
          emailsSent++
        }
      } catch (emailError) {
        console.error(`Failed to send email to ${user.email}:`, emailError)
      }
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: `Checked ${expiringUsers?.length || 0} users, sent ${emailsSent} trial expiry emails` 
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200 
      }
    )

  } catch (error) {
    console.error('Trial expiry check error:', error)
    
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