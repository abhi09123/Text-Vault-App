# Text Vault Email Service

Beautiful transactional emails using ZeptoMail API.

## Setup

1. **Deploy the function:**
   ```bash
   supabase functions deploy send-email
   ```

2. **Set environment variables:**
   ```bash
   supabase secrets set ZEPTOMAIL_API_TOKEN=your_zeptomail_token_here
   ```

3. **Update configuration:**
   - Replace `FROM_EMAIL` with your verified domain
   - Replace `your-project-id` in SQL triggers
   - Update dashboard URLs

## Email Templates

### Welcome Email
- **Trigger**: New user signup
- **Template**: Branded welcome with feature overview
- **CTA**: Go to Dashboard

### Trial Expiry Warning
- **Trigger**: 2 days before trial expires
- **Template**: Urgency-focused with feature loss warning
- **CTA**: Upgrade to Pro

### Upgrade Success
- **Trigger**: Payment status changes to 'active'
- **Template**: Celebration with Pro features list
- **CTA**: Start Using Pro Features

## Usage

```javascript
// Manual email sending
const response = await supabase.functions.invoke('send-email', {
  body: {
    type: 'welcome',
    email: 'user@example.com',
    data: {
      name: 'John Doe',
      dashboardUrl: 'https://yourdomain.com/dashboard'
    }
  }
})
```

## Email Types

- `welcome` - New user welcome
- `trial_expiry` - Trial expiring soon
- `upgrade_success` - Pro upgrade confirmation
- `password_reset` - Password reset (future)
- `usage_alert` - Daily limit reached (future)

## ZeptoMail Configuration

1. Verify your domain in ZeptoMail dashboard
2. Get API token from Settings > API Keys
3. Add token to Supabase secrets
4. Update FROM_EMAIL with your verified domain