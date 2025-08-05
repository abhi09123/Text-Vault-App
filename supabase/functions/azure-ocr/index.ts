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
    console.log('Azure OCR function called')
    console.log('Request method:', req.method)
    console.log('Request headers:', Object.fromEntries(req.headers.entries()))
    
    const requestBody = await req.json()
    console.log('Request body keys:', Object.keys(requestBody))
    
    const { imageBase64 } = requestBody
    
    const apiKey = Deno.env.get('AZURE_VISION_API_KEY')
    const endpoint = Deno.env.get('AZURE_VISION_ENDPOINT')
    
    console.log('API Key exists:', !!apiKey)
    console.log('Endpoint exists:', !!endpoint)
    console.log('Image data exists:', !!imageBase64)
    console.log('Image data length:', imageBase64?.length || 0)
    console.log('Image data starts with:', imageBase64?.substring(0, 50) || 'N/A')
    
    if (!apiKey || !endpoint) {
      console.error('Missing credentials - API Key:', !!apiKey, 'Endpoint:', !!endpoint)
      throw new Error('Azure Vision API credentials not configured')
    }

    if (!imageBase64) {
      console.error('No image data provided in request')
      throw new Error('No image data provided')
    }
    
    // Handle data URL format (mobile might send data:image/jpeg;base64,xxx)
    let cleanBase64 = imageBase64
    if (imageBase64.includes(',')) {
      cleanBase64 = imageBase64.split(',')[1]
      console.log('Cleaned data URL, new length:', cleanBase64.length)
    }
    
    // Validate base64
    try {
      atob(cleanBase64)
    } catch (e) {
      console.error('Invalid base64 data:', e.message)
      throw new Error('Invalid image data format')
    }

    // Convert base64 to binary
    let imageBuffer = Uint8Array.from(atob(cleanBase64), c => c.charCodeAt(0))
    
    console.log('Original image size:', imageBuffer.length, 'bytes')
    
    // Check if image is too large (Azure limit is 4MB)
    const maxSize = 4 * 1024 * 1024 // 4MB
    if (imageBuffer.length > maxSize) {
      console.error('Image too large:', imageBuffer.length, 'bytes. Max allowed:', maxSize)
      throw new Error(`Image too large (${Math.round(imageBuffer.length / 1024 / 1024)}MB). Please use an image smaller than 4MB or compress it before uploading.`)
    }

    console.log('Starting Azure OCR request...')
    console.log('Endpoint URL:', `${endpoint}/vision/v3.2/read/analyze`)
    console.log('Final image buffer size:', imageBuffer.length)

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