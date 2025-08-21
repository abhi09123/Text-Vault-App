import { serve } from "https://deno.land/std@0.168.0/http/server.ts"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

const ZEPTOMAIL_API_URL = 'https://api.zeptomail.in/v1.1/email'
const ZEPTOMAIL_TOKEN = Deno.env.get('ZEPTOMAIL_API_TOKEN')!
const FROM_EMAIL = 'meera@textvault.app'
const FROM_NAME = 'Meera from Text Vault App'

interface EmailRequest {
  type: 'welcome' | 'trial_expiry' | 'upgrade_success' | 'password_reset' | 'auth_confirmation' | 'usage_alert' | 'contact_form'
  email: string
  data: Record<string, any>
}

const emailTemplates = {
  welcome: {
    subject: 'Welcome to Text Vault! 🎉',
    getHtml: (data: any) => `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Welcome to Text Vault</title>
      </head>
      <body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #f8fafc;">
        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 40px 0;">
          <div style="max-width: 600px; margin: 0 auto; background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 10px 25px rgba(0,0,0,0.1);">
            <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 40px; text-align: center;">
              <h1 style="color: white; margin: 0; font-size: 28px; font-weight: bold;">Welcome to Text Vault! 🎉</h1>
              <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0 0; font-size: 16px;">Your productivity journey starts now</p>
            </div>
            
            <div style="padding: 40px;">
              <p style="color: #374151; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">Hi there,</p>
              
              <p style="color: #374151; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
                You're all set to start capturing and organizing text from any website! Text Vault helps you save valuable information with just one click.
              </p>
              
              <div style="background: #f8fafc; padding: 20px; border-radius: 8px; margin: 20px 0;">
                <h3 style="color: #1f2937; margin: 0 0 15px 0; font-size: 18px;">What you can do:</h3>
                <ul style="color: #4b5563; margin: 0; padding-left: 20px;">
                  <li style="margin-bottom: 8px;">✨ Capture text from any website instantly</li>
                  <li style="margin-bottom: 8px;">📱 Use our mobile PWA for on-the-go capturing</li>
                  <li style="margin-bottom: 8px;">🔍 Extract text from images with OCR</li>
                  <li style="margin-bottom: 8px;">📁 Organize with folders and tags (Pro)</li>
                </ul>
              </div>
              
              <div style="text-align: center; margin: 30px 0;">
                <a href="${data.dashboardUrl || 'https://textvault.app/dashboard'}" 
                   style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 14px 28px; border-radius: 8px; text-decoration: none; display: inline-block; font-weight: 600; font-size: 16px; box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);">
                  Go to Dashboard
                </a>
              </div>
            </div>
            
            <div style="background: #f9fafb; padding: 20px; text-align: center; border-top: 1px solid #e5e7eb;">
              <p style="color: #6b7280; font-size: 12px; margin: 0;">
                © 2025 Text Vault. All rights reserved.
              </p>
            </div>
          </div>
        </div>
      </body>
      </html>
    `
  },
  
  trial_expiry: {
    subject: 'Your Pro trial ends in 2 days — keep it for just $0.10/day',
    getHtml: (data: any) => `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Trial Expiring Soon</title>
      </head>
      <body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #f8fafc;">
        <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.1);">
            <div style="background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); padding: 30px; text-align: center;">
              <h1 style="color: white; margin: 0; font-size: 24px; font-weight: bold;">⏰ Trial Expires Soon</h1>
              <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0 0;">Only ${data.daysLeft || 2} days left</p>
              <p style="color: rgba(255,255,255,0.9); margin: 15px 0 0 0; font-size: 16px; font-weight: 500;">Don't lose your best AI chats, captures, and notes</p>
            </div>
            
            <div style="padding: 30px;">
              <p style="color: #374151; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
                Your Text Vault Pro trial is ending soon! Don't lose access to these powerful features:
              </p>
              
              <div style="background: #fef3c7; border: 1px solid #fbbf24; padding: 20px; border-radius: 8px; margin: 20px 0;">
                <h3 style="color: #92400e; margin: 0 0 15px 0; font-size: 18px;">What you'll lose:</h3>
                <ul style="color: #92400e; margin: 0; padding-left: 20px;">
                  <li style="margin-bottom: 8px;">🚫 Unlimited captures from any website</li>
                  <li style="margin-bottom: 8px;">🚫 300 monthly OCR extractions</li>
                  <li style="margin-bottom: 8px;">🚫 Folders and tags organization</li>
                  <li style="margin-bottom: 8px;">🚫 Advanced search and filters</li>
                </ul>
              </div>
              
              <div style="background: #f0f9ff; border: 1px solid #0ea5e9; padding: 20px; border-radius: 8px; margin: 20px 0; text-align: center;">
                <p style="color: #0c4a6e; margin: 0 0 10px 0; font-size: 16px; font-weight: 600;">"Just $0.10/day" feels digestible and cheap.</p>
                <p style="color: #0c4a6e; margin: 0; font-size: 16px; font-style: italic;">"Upgrade now to save hours later — for the price of a coffee a month."</p>
              </div>
              
              <div style="text-align: center; margin: 30px 0;">
                <a href="${data.upgradeUrl || 'https://textvault.app/pricing'}" 
                   style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; padding: 14px 28px; border-radius: 8px; text-decoration: none; display: inline-block; font-weight: 600; font-size: 16px;">
                  Upgrade to Pro - Only $3/month
                </a>
              </div>
            </div>
          </div>
        </div>
      </body>
      </html>
    `
  },
  
  upgrade_success: {
    subject: 'Welcome to Text Vault Pro! 🎉',
    getHtml: (data: any) => `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Welcome to Pro</title>
      </head>
      <body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #f8fafc;">
        <div style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); padding: 40px 0;">
          <div style="max-width: 600px; margin: 0 auto; background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 10px 25px rgba(0,0,0,0.1);">
            <div style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); padding: 40px; text-align: center;">
              <h1 style="color: white; margin: 0; font-size: 28px; font-weight: bold;">Welcome to Pro! 🎉</h1>
              <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0 0; font-size: 16px;">Your upgrade is complete</p>
            </div>
            
            <div style="padding: 40px;">
              <p style="color: #374151; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">Congratulations! You now have access to all Pro features:</p>
              
              <div style="background: #f0fdf4; border: 1px solid #10b981; padding: 20px; border-radius: 8px; margin: 20px 0;">
                <h3 style="color: #065f46; margin: 0 0 15px 0; font-size: 18px;">✨ Your Pro Features:</h3>
                <ul style="color: #065f46; margin: 0; padding-left: 20px;">
                  <li style="margin-bottom: 8px;">✅ Unlimited captures from any website</li>
                  <li style="margin-bottom: 8px;">✅ 300 monthly OCR extractions</li>
                  <li style="margin-bottom: 8px;">✅ Folders and tags organization</li>
                  <li style="margin-bottom: 8px;">✅ Advanced search and filters</li>
                  <li style="margin-bottom: 8px;">✅ Export capabilities</li>
                  <li style="margin-bottom: 8px;">✅ Public sharing</li>
                </ul>
              </div>
              
              <div style="text-align: center; margin: 30px 0;">
                <a href="${data.dashboardUrl || 'https://textvault.app/dashboard'}" 
                   style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; padding: 14px 28px; border-radius: 8px; text-decoration: none; display: inline-block; font-weight: 600; font-size: 16px; box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);">
                  Start Using Pro Features
                </a>
              </div>
              
              <p style="color: #6b7280; font-size: 14px; text-align: center; margin: 20px 0 0 0;">Plan: ${data.plan || 'Pro'} (${data.billingCycle || 'monthly'})</p>
            </div>
            
            <div style="background: #f9fafb; padding: 20px; text-align: center; border-top: 1px solid #e5e7eb;">
              <p style="color: #6b7280; font-size: 12px; margin: 0;">
                © 2025 Text Vault. All rights reserved.
              </p>
            </div>
          </div>
        </div>
      </body>
      </html>
    `
  },
  
  password_reset: {
    subject: 'Reset your Text Vault password',
    getHtml: (data: any) => `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Reset Password</title>
      </head>
      <body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #f8fafc;">
        <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.1);">
            <div style="background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%); padding: 30px; text-align: center;">
              <h1 style="color: white; margin: 0; font-size: 24px; font-weight: bold;">🔐 Reset Your Password</h1>
              <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0 0;">We received a request to reset your password</p>
            </div>
            
            <div style="padding: 30px;">
              <p style="color: #374151; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
                Hi ${data.name || 'there'},
              </p>
              
              <p style="color: #374151; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
                Click the button below to reset your Text Vault password. This link will expire in 1 hour for security.
              </p>
              
              <div style="text-align: center; margin: 30px 0;">
                <a href="${data.resetUrl}" 
                   style="background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%); color: white; padding: 14px 28px; border-radius: 8px; text-decoration: none; display: inline-block; font-weight: 600; font-size: 16px;">
                  Reset Password
                </a>
              </div>
              
              <div style="background: #fef3c7; border: 1px solid #fbbf24; padding: 15px; border-radius: 8px; margin: 20px 0;">
                <p style="color: #92400e; margin: 0; font-size: 14px;">
                  <strong>Security tip:</strong> If you didn't request this password reset, you can safely ignore this email. Your password will remain unchanged.
                </p>
              </div>
              
              <p style="color: #6b7280; font-size: 14px; margin: 20px 0 0 0;">
                If the button doesn't work, copy and paste this link into your browser:<br>
                <span style="word-break: break-all;">${data.resetUrl}</span>
              </p>
            </div>
            
            <div style="background: #f9fafb; padding: 20px; text-align: center; border-top: 1px solid #e5e7eb;">
              <p style="color: #6b7280; font-size: 12px; margin: 0;">
                © 2025 Text Vault. All rights reserved.
              </p>
            </div>
          </div>
        </div>
      </body>
      </html>
    `
  },
  
  contact_form: {
    subject: 'New Contact Form Submission - Text Vault',
    getHtml: (data: any) => `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Contact Form Submission</title>
      </head>
      <body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #f8fafc;">
        <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.1);">
            <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center;">
              <h1 style="color: white; margin: 0; font-size: 24px; font-weight: bold;">📧 New Contact Form Submission</h1>
              <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0 0;">From Text Vault App</p>
            </div>
            
            <div style="padding: 30px;">
              <div style="background: #f8fafc; padding: 20px; border-radius: 8px; margin: 20px 0;">
                <h3 style="color: #1f2937; margin: 0 0 15px 0; font-size: 18px;">Contact Details:</h3>
                <p style="color: #374151; margin: 5px 0;"><strong>Name:</strong> ${data.name}</p>
                <p style="color: #374151; margin: 5px 0;"><strong>Email:</strong> ${data.email}</p>
                <p style="color: #374151; margin: 5px 0;"><strong>Subject:</strong> ${data.subject || 'No subject'}</p>
              </div>
              
              <div style="background: #f0f9ff; border: 1px solid #0ea5e9; padding: 20px; border-radius: 8px; margin: 20px 0;">
                <h3 style="color: #0c4a6e; margin: 0 0 15px 0; font-size: 18px;">Message:</h3>
                <p style="color: #0c4a6e; margin: 0; font-size: 16px; line-height: 1.6; white-space: pre-wrap;">${data.message}</p>
              </div>
              
              <div style="background: #f9fafb; padding: 15px; border-radius: 8px; margin: 20px 0;">
                <p style="color: #6b7280; margin: 0; font-size: 14px;">
                  <strong>Submitted:</strong> ${new Date().toLocaleString()}<br>
                  <strong>Reply to:</strong> ${data.email}
                </p>
              </div>
            </div>
          </div>
        </div>
      </body>
      </html>
    `
  },
  
  email_capture_confirmation: {
    subject: '✅ Email captured successfully - Text Vault',
    getHtml: (data: any) => `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Email Captured</title>
      </head>
      <body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #f8fafc;">
        <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.1);">
            <div style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); padding: 30px; text-align: center;">
              <h1 style="color: white; margin: 0; font-size: 24px; font-weight: bold;">✅ Email Captured!</h1>
              <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0 0;">Your email has been saved to Text Vault</p>
            </div>
            
            <div style="padding: 30px;">
              <p style="color: #374151; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
                Great! Your email has been successfully captured and saved to your Text Vault.
              </p>
              
              <div style="background: #f0fdf4; border: 1px solid #10b981; padding: 20px; border-radius: 8px; margin: 20px 0;">
                <h3 style="color: #065f46; margin: 0 0 10px 0; font-size: 16px;">📧 Captured Email:</h3>
                <p style="color: #065f46; margin: 0; font-weight: 600;">${data.captureTitle}</p>
              </div>
              
              <div style="text-align: center; margin: 30px 0;">
                <a href="${data.dashboardUrl}" 
                   style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; padding: 14px 28px; border-radius: 8px; text-decoration: none; display: inline-block; font-weight: 600; font-size: 16px;">
                  View in Dashboard
                </a>
              </div>
              
              <div style="background: #f0f9ff; border: 1px solid #0ea5e9; padding: 15px; border-radius: 8px; margin: 20px 0;">
                <p style="color: #0c4a6e; margin: 0; font-size: 14px;">
                  <strong>💡 Tip:</strong> You can forward any email to your capture address to automatically save it to Text Vault. Perfect for newsletters, receipts, and important messages!
                </p>
              </div>
            </div>
            
            <div style="background: #f9fafb; padding: 20px; text-align: center; border-top: 1px solid #e5e7eb;">
              <p style="color: #6b7280; font-size: 12px; margin: 0;">
                © 2025 Text Vault. All rights reserved.
              </p>
            </div>
          </div>
        </div>
      </body>
      </html>
    `
  },
  
  auth_confirmation: {
    subject: 'Confirm your Text Vault account',
    getHtml: (data: any) => `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Confirm Your Account</title>
      </head>
      <body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #f8fafc;">
        <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.1);">
            <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center;">
              <h1 style="color: white; margin: 0; font-size: 24px; font-weight: bold;">📧 Confirm Your Account</h1>
              <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0 0;">One more step to get started</p>
            </div>
            
            <div style="padding: 30px;">
              <p style="color: #374151; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
                Hi ${data.name || 'there'},
              </p>
              
              <p style="color: #374151; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
                Thanks for signing up for Text Vault! Click the button below to confirm your email address and activate your account.
              </p>
              
              <div style="text-align: center; margin: 30px 0;">
                <a href="${data.confirmUrl}" 
                   style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 14px 28px; border-radius: 8px; text-decoration: none; display: inline-block; font-weight: 600; font-size: 16px;">
                  Confirm Email Address
                </a>
              </div>
              
              <div style="background: #f0f9ff; border: 1px solid #0ea5e9; padding: 15px; border-radius: 8px; margin: 20px 0;">
                <p style="color: #0c4a6e; margin: 0; font-size: 14px;">
                  <strong>What's next?</strong> After confirming, you'll get access to capture text from any website and organize it with our powerful tools.
                </p>
              </div>
              
              <p style="color: #6b7280; font-size: 14px; margin: 20px 0 0 0;">
                If the button doesn't work, copy and paste this link into your browser:<br>
                <span style="word-break: break-all;">${data.confirmUrl}</span>
              </p>
            </div>
            
            <div style="background: #f9fafb; padding: 20px; text-align: center; border-top: 1px solid #e5e7eb;">
              <p style="color: #6b7280; font-size: 12px; margin: 0;">
                © 2025 Text Vault. All rights reserved.
              </p>
            </div>
          </div>
        </div>
      </body>
      </html>
    `
  }
}

const sanitizeInput = (input: string): string => {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .slice(0, 1000)
}

const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email) && email.length <= 254
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { type, email, data }: EmailRequest = await req.json()
    
    // Input validation
    if (!validateEmail(email)) {
      throw new Error('Invalid email address')
    }
    
    // Sanitize data fields
    const sanitizedData = {
      ...data,
      name: data.name ? sanitizeInput(data.name) : '',
      plan: data.plan ? sanitizeInput(data.plan) : '',
      billingCycle: data.billingCycle ? sanitizeInput(data.billingCycle) : ''
    }

    if (!ZEPTOMAIL_TOKEN) {
      throw new Error('ZeptoMail API token not configured')
    }

    const template = emailTemplates[type]
    if (!template) {
      throw new Error(`Unknown email template: ${type}`)
    }

    const emailPayload = {
      from: {
        address: FROM_EMAIL,
        name: FROM_NAME
      },
      to: [{
        email_address: {
          address: email,
          name: data.name || email.split('@')[0]
        }
      }],
      subject: template.subject,
      htmlbody: template.getHtml(sanitizedData)
    }

    const response = await fetch(ZEPTOMAIL_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Zoho-enczapikey ${ZEPTOMAIL_TOKEN}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(emailPayload)
    })

    if (!response.ok) {
      const errorText = await response.text()
      throw new Error(`ZeptoMail API error: ${response.status} - ${errorText}`)
    }

    const result = await response.json()
    
    return new Response(
      JSON.stringify({ success: true, messageId: result.data?.[0]?.message_id }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200 
      }
    )

  } catch (error) {
    console.error('Email sending error:', error)
    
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