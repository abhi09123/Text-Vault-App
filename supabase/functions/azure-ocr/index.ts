import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { imageBase64 } = await req.json()
    
    const apiKey = Deno.env.get('AZURE_VISION_API_KEY')
    const endpoint = Deno.env.get('AZURE_VISION_ENDPOINT')
    
    if (!apiKey || !endpoint) {
      throw new Error('Azure Vision API credentials not configured')
    }

    if (!imageBase64) {
      throw new Error('No image data provided')
    }

    // Convert base64 to binary
    const imageBuffer = Uint8Array.from(atob(imageBase64), c => c.charCodeAt(0))

    console.log('Starting Azure OCR request...')

    // Step 1: Submit image for OCR processing
    const response = await fetch(`${endpoint}/vision/v3.2/read/analyze`, {
      method: 'POST',
      headers: {
        'Ocp-Apim-Subscription-Key': apiKey,
        'Content-Type': 'application/octet-stream'
      },
      body: imageBuffer
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error('Azure API error:', response.status, errorText)
      throw new Error(`Azure API error: ${response.status} - ${errorText}`)
    }

    // Get operation location from headers
    const operationLocation = response.headers.get('Operation-Location')
    if (!operationLocation) {
      throw new Error('No operation location returned from Azure API')
    }

    console.log('OCR operation started, polling for results...')

    // Step 2: Poll for results
    let result
    let attempts = 0
    const maxAttempts = 15 // Increased for better reliability
    const pollInterval = 1000 // 1 second

    while (attempts < maxAttempts) {
      await new Promise(resolve => setTimeout(resolve, pollInterval))
      
      const resultResponse = await fetch(operationLocation, {
        headers: {
          'Ocp-Apim-Subscription-Key': apiKey
        }
      })

      if (!resultResponse.ok) {
        console.error('Error polling results:', resultResponse.status)
        throw new Error(`Error polling results: ${resultResponse.status}`)
      }

      result = await resultResponse.json()
      console.log(`Poll attempt ${attempts + 1}: Status = ${result.status}`)
      
      if (result.status === 'succeeded') {
        break
      } else if (result.status === 'failed') {
        throw new Error('OCR processing failed')
      }
      
      attempts++
    }

    if (result.status !== 'succeeded') {
      throw new Error('OCR processing timeout - please try again')
    }

    // Step 3: Extract text from result
    let extractedText = ''
    let confidence = 0
    let lineCount = 0

    if (result.analyzeResult?.readResults) {
      for (const page of result.analyzeResult.readResults) {
        for (const line of page.lines) {
          extractedText += line.text + '\n'
          // Calculate average confidence
          if (line.confidence !== undefined) {
            confidence += line.confidence
            lineCount++
          }
        }
      }
    }

    // Calculate average confidence
    const avgConfidence = lineCount > 0 ? confidence / lineCount : 0

    const finalText = extractedText.trim()
    console.log(`OCR completed successfully. Text length: ${finalText.length}, Confidence: ${avgConfidence.toFixed(2)}`)

    return new Response(
      JSON.stringify({ 
        success: true, 
        text: finalText,
        confidence: avgConfidence,
        provider: 'azure'
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    console.error('Azure OCR error:', error)
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error.message,
        provider: 'azure'
      }),
      { 
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    )
  }
})