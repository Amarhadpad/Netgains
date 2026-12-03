# SMTP Email Configuration Guide - NetGains Technologies

## Environment Variables Setup

The email system now uses configurable environment variables for maximum flexibility. Configure the following secrets in your Supabase project:

### Required Environment Variables:

1. **SMTP_HOST** - Your SMTP server hostname
   - Example: `secure.netgains.in`
   - Example: `smtp.gmail.com`
   - Example: `smtp.office365.com`

2. **SMTP_PORT** - SMTP server port
   - Port `25` - Standard SMTP (may be blocked by some cloud providers)
   - Port `587` - STARTTLS (Recommended)
   - Port `465` - SSL/TLS

3. **SMTP_USER** - SMTP authentication username (usually an email address)
   - Example: `saleslead@netgainstechnologies.com`

4. **SMTP_PASS** - SMTP authentication password
   - Your SMTP account password or app-specific password

### How to Configure in Supabase:

1. Go to your Supabase Project Dashboard
2. Navigate to Settings → Edge Functions → Secrets
3. Add each environment variable with its corresponding value

### Example Configuration for NetGains:

```
SMTP_HOST=secure.netgains.in
SMTP_PORT=587
SMTP_USER=saleslead@netgainstechnologies.com
SMTP_PASS=your_password_here
```

### Alternative SMTP Providers:

#### Gmail:
```
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-specific-password
```

#### Microsoft 365/Outlook:
```
SMTP_HOST=smtp.office365.com
SMTP_PORT=587
SMTP_USER=your-email@outlook.com
SMTP_PASS=your-password
```

#### SendGrid:
```
SMTP_HOST=smtp.sendgrid.net
SMTP_PORT=587
SMTP_USER=apikey
SMTP_PASS=your-sendgrid-api-key
```

## Email Workflow

### Contact Form Submission Process:

1. **User submits contact form** → Data is validated
2. **Save to database** → Submission stored in KV store
3. **Send confirmation email** → User receives thank you email with resources
4. **Send internal notification** → Sales team receives lead notification
5. **Return success** → User sees success message

### Error Handling:

- If SMTP configuration is missing → Error logged, form still saved
- If email sending fails → Error logged with details, form still saved
- If database save fails → Error returned to user

### Logging:

The system provides comprehensive logging:
- SMTP configuration validation
- Connection verification
- Email sending status
- Detailed error messages with error codes

## Troubleshooting

### Common Error Codes:

- **ETIMEDOUT** - Connection timeout
  - Check: Network connectivity, firewall rules
  - Solution: Verify SMTP_HOST and SMTP_PORT are correct

- **ECONNREFUSED** - Connection refused
  - Check: SMTP server is running and accessible
  - Solution: Verify host and port configuration

- **EAUTH** - Authentication failed
  - Check: Username and password are correct
  - Solution: Verify SMTP_USER and SMTP_PASS credentials

### Network Restrictions:

Some cloud providers (including Supabase Edge Functions) may block certain ports:
- Port 25 is commonly blocked
- Port 587 (STARTTLS) is usually allowed
- Port 465 (SSL/TLS) is usually allowed

## Testing

To test the email configuration:

1. Submit a test contact form
2. Check the Supabase Edge Function logs
3. Look for SMTP configuration output
4. Verify connection status
5. Check for email delivery

## Production Checklist

- [ ] SMTP_HOST configured
- [ ] SMTP_PORT configured (use 587 for STARTTLS)
- [ ] SMTP_USER configured
- [ ] SMTP_PASS configured
- [ ] Test contact form submission
- [ ] Verify user receives confirmation email
- [ ] Verify sales team receives notification email
- [ ] Check error logs for any issues

## Security Best Practices

1. **Never commit credentials** to version control
2. **Use app-specific passwords** when available (Gmail, Outlook)
3. **Enable 2FA** on email accounts
4. **Restrict SMTP user** permissions to sending only
5. **Monitor failed authentication** attempts
6. **Rotate passwords** regularly

## Email Templates

The system includes two professional HTML email templates:

### 1. User Confirmation Email
- NetGains branding
- Service-specific resources
- Company information
- Professional formatting

### 2. Sales Team Notification
- Lead details
- Contact information
- Service of interest
- Submission timestamp

Both templates are mobile-responsive and follow email best practices.
