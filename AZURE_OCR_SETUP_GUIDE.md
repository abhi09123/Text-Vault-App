# Azure Computer Vision OCR Setup Guide

This guide will help you set up Azure Computer Vision API to replace Tesseract.js for OCR functionality in your Text Vault application.

## Why Azure Computer Vision?

- **Superior Accuracy**: 95-99% accuracy vs Tesseract's 70-85%
- **Better Mobile Support**: Optimized for mobile camera captures
- **Multilingual**: Supports 73+ languages including Hindi, Arabic, Chinese
- **Cost Effective**: $1.00 per 1,000 transactions (first 5,000/month free)
- **Fast Processing**: 2-3 seconds vs Tesseract's 10-15 seconds
- **Reliable Infrastructure**: Microsoft's proven cloud platform

## Step 1: Create Azure Account

1. Go to [portal.azure.com](https://portal.azure.com)
2. Sign up for free account (gets $200 credit for 30 days)
3. No credit card required for free tier
4. Free tier includes 5,000 OCR transactions per month

## Step 2: Create Computer Vision Resource

1. In Azure Portal, click **"Create a resource"**
2. Search for **"Computer Vision"**
3. Click **"Create"**
4. Fill in details:
   - **Subscription**: Your subscription
   - **Resource Group**: Create new (e.g., "text-vault-rg")
   - **Region**: Choose closest to your users:
     - **East US** (for North America)
     - **West Europe** (for Europe)
     - **Southeast Asia** (for Asia-Pacific)
   - **Name**: "text-vault-vision" (must be globally unique)
   - **Pricing Tier**: 
     - **Free F0**: 5,000 transactions/month (recommended for testing)
     - **Standard S1**: $1/1000 transactions (for production)

5. Click **"Review + Create"** then **"Create"**

## Step 3: Get API Credentials

1. After creation, go to your Computer Vision resource
2. Click **"Keys and Endpoint"** in left menu
3. Copy these values:
   - **Key 1** (your API key)
   - **Endpoint** (your API endpoint URL)

Example endpoint: `https://text-vault-vision.cognitiveservices.azure.com/`

## Step 4: Configure Environment Variables

### For Supabase Edge Functions:

```bash
# Set secrets in Supabase
supabase secrets set AZURE_VISION_API_KEY=your_api_key_here
supabase secrets set AZURE_VISION_ENDPOINT=https://your-resource-name.cognitiveservices.azure.com/
```

### For Local Development:

Add to your `.env` file:
```env
AZURE_VISION_API_KEY=your_api_key_here
AZURE_VISION_ENDPOINT=https://your-resource-name.cognitiveservices.azure.com/
```

## Step 5: Deploy Azure OCR Function

The Azure OCR Edge Function has already been created at `supabase/functions/azure-ocr/index.ts`.

Deploy it:
```bash
supabase functions deploy azure-ocr
```

## Step 6: Test the Integration

1. Start your application:
   ```bash
   npm run dev
   ```

2. Navigate to the dashboard
3. Try the OCR functionality:
   - **Mobile**: Use the green camera button
   - **Desktop**: Use the orange upload button

## Cost Breakdown

### Free Tier (Perfect for Testing)
- **5,000 transactions/month** - FREE
- No time limit
- Full API features

### Standard Tier (Production)
- **$1.00 per 1,000 transactions**
- For your app with 300 OCR extractions/month per Pro user:
  - **Monthly cost**: $0.30 per Pro user
  - **Very affordable** compared to other OCR services

### Example Costs:
- **100 Pro users**: $30/month for OCR
- **500 Pro users**: $150/month for OCR
- **1000 Pro users**: $300/month for OCR

## Features Included

✅ **Text Recognition**: Printed and handwritten text
✅ **73 Languages**: Including English, Spanish, French, German, Chinese, Japanese, Arabic, Hindi
✅ **Layout Analysis**: Preserves text structure and formatting
✅ **High Accuracy**: 95-99% accuracy for clear images
✅ **Fast Processing**: 2-3 seconds average
✅ **Mobile Optimized**: Works great with phone camera captures
✅ **Confidence Scores**: Know how reliable each extraction is

## Troubleshooting

### Common Issues:

**1. "Azure Vision API credentials not configured"**
- Solution: Ensure environment variables are set correctly
- Check: `supabase secrets list` to verify secrets are set

**2. "OCR processing timeout"**
- Solution: Image might be too large or complex
- Try: Resize image to under 4MB before processing

**3. "No text found in image"**
- Solution: Ensure image has clear, readable text
- Try: Better lighting, higher resolution, or different angle

**4. Low accuracy results**
- Solution: Improve image quality
- Tips: Good lighting, avoid blur, ensure text is horizontal

### Performance Tips:

1. **Image Quality**: Higher resolution = better accuracy
2. **File Size**: Keep under 4MB for faster processing
3. **Lighting**: Good lighting dramatically improves results
4. **Text Orientation**: Horizontal text works best
5. **Language**: Specify correct language if known

## Migration from Tesseract

The migration has been completed automatically:

✅ **Removed**: `tesseract.js` dependency from package.json
✅ **Updated**: `CameraOCR.tsx` to use Azure API
✅ **Updated**: `DesktopOCR.tsx` to use Azure API
✅ **Created**: Azure OCR Edge Function
✅ **Added**: Environment variables configuration

## Security Best Practices

1. **Never expose API keys** in frontend code
2. **Use environment variables** for all credentials
3. **Rotate keys regularly** (every 90 days recommended)
4. **Monitor usage** in Azure portal to detect anomalies
5. **Set up alerts** for unusual usage patterns

## Monitoring and Analytics

### Azure Portal Monitoring:
1. Go to your Computer Vision resource
2. Click **"Metrics"** to see:
   - Request count
   - Response time
   - Error rate
   - Data processed

### Usage Tracking:
- Monitor monthly transaction count
- Set up billing alerts
- Track accuracy improvements

## Support

### Azure Support:
- [Azure Computer Vision Documentation](https://docs.microsoft.com/en-us/azure/cognitive-services/computer-vision/)
- [Azure Support Portal](https://portal.azure.com/#blade/Microsoft_Azure_Support/HelpAndSupportBlade)

### Text Vault Support:
- Check the Edge Function logs in Supabase dashboard
- Monitor OCR success/failure rates
- Contact support if accuracy drops below expected levels

## Next Steps

1. **Deploy the function**: `supabase functions deploy azure-ocr`
2. **Set environment variables**: Use the commands above
3. **Test thoroughly**: Try various image types and qualities
4. **Monitor usage**: Keep track of monthly transaction count
5. **Optimize**: Adjust image processing based on results

Your OCR system is now powered by Microsoft Azure's industry-leading Computer Vision API! 🎉