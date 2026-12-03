# NetGains Email Service - Node.js Server

This Node.js Express server handles email notifications for contact form submissions by monitoring the Supabase KV store and sending emails via SMTP.

## Architecture

```
Website → Supabase Edge Function → Database (KV Store)
                                        ↓
                                  Node.js Server
                                        ↓
                                   SMTP Email
```

## Features

✅ Polls Supabase KV store every 10 seconds for new contact submissions  
✅ Sends professional HTML emails to users and sales team  
✅ Automatic retry logic with exponential backoff (3 attempts)  
✅ Prevents duplicate email sends by tracking processed submissions  
✅ Updates submission status to 'emailed' after successful send  
✅ Health check and statistics endpoints  
✅ Graceful shutdown handling  

## Prerequisites

- Node.js 16+ installed
- Access to Supabase project with service role key
- SMTP server credentials (secure.netgains.in)
- Environment variables configured

## Installation

1. **Clone or navigate to this directory:**
   ```bash
   cd nodejs-email-server
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment variables:**
   ```bash
   cp .env.example .env
   ```

4. **Edit `.env` file with your actual credentials:**
   ```bash
   # Required environment variables:
   SUPABASE_URL=https://your-project.supabase.co
   SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
   SMTP_HOST=secure.netgains.in
   SMTP_PORT=587
   SMTP_USER=saleslead@netgainstechnologies.com
   SMTP_PASS=your-password
   PORT=3001
   ```

## Running the Server

### Production Mode
```bash
npm start
```

### Development Mode (with auto-reload)
```bash
npm run dev
```

### Test SMTP Connection
```bash
npm test
```

## Server Endpoints

### Health Check
```bash
GET http://localhost:3001/health
```

**Response:**
```json
{
  "status": "ok",
  "service": "NetGains Email Service",
  "uptime": 1234.56,
  "processedCount": 42
}
```

### Statistics
```bash
GET http://localhost:3001/stats
```

**Response:**
```json
{
  "processedSubmissions": 42,
  "uptime": 1234.56,
  "smtpConfig": {
    "host": "secure.netgains.in",
    "port": "587",
    "user": "saleslead@netgainstechnologies.com"
  }
}
```

## How It Works

### 1. **Polling Mechanism**
- Server polls Supabase KV store every 10 seconds
- Queries for records with key pattern: `contact_submission:%`
- Only processes submissions with `status: 'new'`

### 2. **Email Sending**
- Generates two HTML emails:
  - **User Confirmation**: Professional thank you email with service details
  - **Sales Notification**: Internal lead notification with submission details

### 3. **Retry Logic**
- Each email has 3 send attempts
- Exponential backoff: 2s, 4s, 6s delays
- Logs all attempts and errors

### 4. **Status Updates**
- After successful email send, updates submission status to `'emailed'`
- Adds `emailSentAt` timestamp
- Tracks processed IDs in memory to prevent duplicates

### 5. **Error Handling**
- Logs all errors without crashing
- Continues polling even if individual emails fail
- Graceful shutdown on Ctrl+C

## Database Schema

The server reads from the `kv_store_db37aaf0` table:

```typescript
{
  key: "contact_submission:contact_1234567890_abc123",
  value: {
    id: "contact_1234567890_abc123",
    name: "John Doe",
    email: "john@example.com",
    phone: "+91 1234567890",
    company: "Example Corp",
    service: "googleworkspace",
    message: "I'm interested in Google Workspace...",
    status: "new",  // Changed to "emailed" after processing
    submittedAt: "2026-03-06T10:30:00.000Z",
    emailSentAt: "2026-03-06T10:30:15.000Z"  // Added after email sent
  }
}
```

## Deployment Options

### Option 1: Local Server (Development)
```bash
npm start
```
Keep the terminal window open. Server runs on `localhost:3001`.

### Option 2: PM2 (Production on Server)
```bash
# Install PM2 globally
npm install -g pm2

# Start the service
pm2 start server.js --name netgains-email-service

# Auto-restart on server reboot
pm2 startup
pm2 save

# Monitor logs
pm2 logs netgains-email-service

# Restart service
pm2 restart netgains-email-service

# Stop service
pm2 stop netgains-email-service
```

### Option 3: Docker Container
```dockerfile
FROM node:16-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --production
COPY . .
EXPOSE 3001
CMD ["npm", "start"]
```

Build and run:
```bash
docker build -t netgains-email-service .
docker run -d --env-file .env -p 3001:3001 --name email-service netgains-email-service
```

### Option 4: Systemd Service (Linux)
Create `/etc/systemd/system/netgains-email.service`:
```ini
[Unit]
Description=NetGains Email Service
After=network.target

[Service]
Type=simple
User=www-data
WorkingDirectory=/path/to/nodejs-email-server
Environment=NODE_ENV=production
EnvironmentFile=/path/to/nodejs-email-server/.env
ExecStart=/usr/bin/node server.js
Restart=on-failure
RestartSec=10

[Install]
WantedBy=multi-user.target
```

Start the service:
```bash
sudo systemctl enable netgains-email
sudo systemctl start netgains-email
sudo systemctl status netgains-email
```

## Monitoring & Logs

### View Logs (PM2)
```bash
pm2 logs netgains-email-service --lines 100
```

### View Logs (Systemd)
```bash
sudo journalctl -u netgains-email -f
```

### View Logs (Docker)
```bash
docker logs -f email-service
```

## Troubleshooting

### Issue: "Missing required environment variables"
**Solution**: Ensure all variables in `.env` file are set correctly.

### Issue: "Error fetching submissions"
**Solution**: 
- Check `SUPABASE_URL` is correct
- Verify `SUPABASE_SERVICE_ROLE_KEY` has permissions
- Ensure `kv_store_db37aaf0` table exists

### Issue: "SMTP connection failed"
**Solution**:
- Verify SMTP credentials are correct
- Ensure port 587 is not blocked by firewall
- Check if SMTP server is accessible from your server

### Issue: Emails not sending
**Solution**:
- Check if submissions have `status: 'new'`
- Verify server is running (`/health` endpoint)
- Review logs for specific error messages
- Test SMTP connection with `npm test`

### Issue: Duplicate emails
**Solution**: The server tracks processed IDs in memory. If restarted, it may resend recent emails. This is expected behavior. To prevent:
- Manually update submission status to 'emailed' in database
- Or: Implement persistent storage for processed IDs (future enhancement)

## Security Best Practices

✅ Use `.env` file for credentials (never commit to Git)  
✅ Use SUPABASE_SERVICE_ROLE_KEY (not public anon key)  
✅ Use SMTP port 587 with STARTTLS encryption  
✅ Restrict server access with firewall rules  
✅ Run server as non-root user in production  
✅ Regularly rotate SMTP credentials  
✅ Monitor logs for suspicious activity  

## Performance Tuning

### Adjust Polling Interval
Edit `POLL_INTERVAL` in `server.js`:
```javascript
const POLL_INTERVAL = 5000; // Poll every 5 seconds (faster)
const POLL_INTERVAL = 30000; // Poll every 30 seconds (slower, less DB load)
```

### Adjust Retry Settings
Edit retry parameters in `sendEmailWithRetry()`:
```javascript
await sendEmailWithRetry(mailOptions, 5, 3000); // 5 retries, 3 second delay
```

## Maintenance

### Update Dependencies
```bash
npm update
npm audit fix
```

### Backup
The server is stateless and doesn't store data. All data is in Supabase.

### Restart Schedule
Recommended: Restart daily to clear memory (optional):
```bash
# PM2
pm2 restart netgains-email-service --cron "0 3 * * *"

# Systemd timer (create separate .timer file)
```

## Support

For issues or questions:
- Check logs first
- Review troubleshooting section
- Verify environment variables
- Test SMTP connection manually

## Future Enhancements

- [ ] Webhook endpoint for real-time processing (instead of polling)
- [ ] Persistent storage for processed submission IDs
- [ ] Email template customization via config file
- [ ] Support for multiple email templates
- [ ] Retry queue for failed emails
- [ ] Detailed email analytics and reporting
- [ ] Support for attachments
- [ ] Multi-language email templates

## License

MIT License - NetGains Technologies Pvt. Ltd.
