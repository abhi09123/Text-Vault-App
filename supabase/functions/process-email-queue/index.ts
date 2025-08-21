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
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    // Get unprocessed emails from queue
    const { data: emailQueue, error: queueError } = await supabaseClient
      .from('email_queue')
      .select('*')
      .eq('processed', false)
      .order('created_at', { ascending: true })
      .limit(10)

    if (queueError) {
      throw new Error(`Queue fetch error: ${queueError.message}`)
    }

    if (!emailQueue || emailQueue.length === 0) {
      return new Response(JSON.stringify({ 
        success: true, 
        message: 'No emails to process' 
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200
      })
    }

    let processedCount = 0
    let errorCount = 0

    for (const emailJob of emailQueue) {
      try {
        const { error: sendError } = await supabaseClient.functions.invoke('send-email', {
          body: {
            type: emailJob.email_type,
            email: emailJob.recipient_email,
            data: emailJob.email_data || {}
          }
        })

        if (sendError) {
          console.error(`Failed to send email ${emailJob.id}:`, sendError)
          errorCount++
          continue
        }

        await supabaseClient
          .from('email_queue')
          .update({ 
            processed: true, 
            processed_at: new Date().toISOString() 
          })
          .eq('id', emailJob.id)

        processedCount++
        console.log(`Successfully processed email ${emailJob.id}`)

      } catch (error) {
        console.error(`Error processing email ${emailJob.id}:`, error)
        errorCount++
      }
    }

    return new Response(JSON.stringify({
      success: true,
      processed: processedCount,
      errors: errorCount,
      total: emailQueue.length
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200
    })

  } catch (error) {
    console.error('Email queue processing error:', error)
    
    return new Response(JSON.stringify({
      success: false,
      error: error.message
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500
    })
  }
})