/**
 * NetGains Contact Form Email Service
 * Node.js Express server that listens to Supabase KV store for new contact submissions
 * and sends email notifications via SMTP
 */

const express = require('express');
const { createClient } = require('@supabase/supabase-js');
const nodemailer = require('nodemailer');
require('dotenv').config({ path: ".env" });

const app = express();
const PORT = process.env.PORT || 3001;

// Validate environment variables
const requiredEnvVars = [
  'SUPABASE_URL',
  'SUPABASE_SERVICE_ROLE_KEY',
  'SMTP_HOST',
  'SMTP_PORT',
  'SMTP_USER',
  'SMTP_PASS'
];

const HR_RECIPIENTS = [
  "careers@netgainstechnologies.com","jobs@netgainstechnologies.com"
];
console.log('=== NetGains Email Service Starting ===');
console.log('Checking environment variables...');

const missingVars = requiredEnvVars.filter(varName => !process.env[varName]);
if (missingVars.length > 0) {
  console.error('❌ Missing required environment variables:');
  missingVars.forEach(varName => console.error(`  - ${varName}`));
  console.error('\nPlease create a .env file with all required variables.');
  process.exit(1);
}

console.log('✓ All environment variables configured');

// Initialize Supabase client with service role key
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

// Create SMTP transporter with enhanced configuration
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT),
  secure: false, // Use STARTTLS for port 587
  requireTLS: true, // Force STARTTLS
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
  tls: {
    rejectUnauthorized: false, // Accept self-signed certificates
    minVersion: 'TLSv1.2',
    ciphers: 'HIGH:MEDIUM:!aNULL:!eNULL:@STRENGTH',
  },
  connectionTimeout: 60000,
  greetingTimeout: 60000,
  socketTimeout: 60000,
  pool: false, // No connection pooling
  maxConnections: 1,
  debug: false,
  logger: false,
});

console.log('✓ SMTP transporter configured');
console.log(`  Host: ${process.env.SMTP_HOST}`);
console.log(`  Port: ${process.env.SMTP_PORT}`);
console.log(`  User: ${process.env.SMTP_USER}`);

// Service mapping for email templates
const SERVICE_MAP = {
  // Product Services
  'officeconnect': {
    name: 'OfficeConnect',
    value: 'seamless Microsoft 365 and Google Workspace integration, enhanced collaboration, and unified productivity',
    brochure: 'https://www.netgainstechnologies.com/service/officeconnect',
    page: 'https://www.netgainstechnologies.com/service/officeconnect',
    demo: ''
  },
  'smarthybrid': {
    name: 'SmartHybrid',
    value: 'intelligent hybrid email solutions, seamless cloud migration, and unified communication management',
    brochure: 'https://www.netgainstechnologies.com/service/smarthybrid',
    page: 'https://www.netgainstechnologies.com/service/smarthybrid',
    demo: ''
  },
  'm3c': {
    name: 'M3C Quantum',
    value: 'advanced email archiving, compliance-ready data retention, and intelligent search capabilities',
    brochure: 'https://www.netgainstechnologies.com/service/m3c',
    page: 'https://www.netgainstechnologies.com/service/m3c',
    demo: ''
  },
  'googleworkspace': {
    name: 'Google Workspace',
    value: 'cloud-based productivity suite, real-time collaboration tools, and enterprise-grade security',
    brochure: 'https://www.netgainstechnologies.com/service/googleworkspace',
    page: 'https://www.netgainstechnologies.com/service/googleworkspace',
    demo: ''
  },
  'microsoft365': {
    name: 'Microsoft 365',
    value: 'comprehensive cloud productivity, advanced security features, and seamless business integration',
    brochure: 'https://www.netgainstechnologies.com/service/microsoft365',
    page: 'https://www.netgainstechnologies.com/service/microsoft365',
    demo: ''
  },
  'spamfence': {
    name: 'SpamFence',
    value: 'advanced spam filtering, email threat protection, and real-time security monitoring',
    brochure: 'https://www.netgainstechnologies.com/service/spamfence',
    page: 'https://www.netgainstechnologies.com/service/spamfence',
    demo: ''
  },
  'wafence': {
    name: 'WaFence',
    value: 'enterprise WhatsApp archiving, compliance-ready messaging retention, and secure communication management',
    brochure: 'https://www.netgainstechnologies.com/service/wafence',
    page: 'https://www.netgainstechnologies.com/service/wafence',
    demo: ''
  },
  'dlp': {
    name: 'DLP (Data Loss Prevention)',
    value: 'comprehensive data protection, sensitive information security, and regulatory compliance',
    brochure: 'https://www.netgainstechnologies.com/service/dlp',
    page: 'https://www.netgainstechnologies.com/service/dlp',
    demo: ''
  },
  'promo': {
    name: 'M3C Promo',
    value: 'special promotional email archiving solutions with enterprise-grade features',
    brochure: 'https://www.netgainstechnologies.com/service/m3c',
    page: 'https://www.netgainstechnologies.com/service/m3c',
    demo: ''
  },
  'dnssync': {
    name: 'DNSSync',
    value: 'automated DNS management, seamless email routing, and reliable mail flow optimization',
    brochure: 'https://www.netgainstechnologies.com/service/dnssync',
    page: 'https://www.netgainstechnologies.com/service/dnssync',
    demo: ''
  },
  'flexcloud': {
    name: 'FlexCloud Platform',
    value: 'flexible cloud infrastructure, scalable hosting solutions, and enterprise-grade reliability',
    brochure: 'https://www.netgainstechnologies.com/service/flexcloud',
    page: 'https://www.netgainstechnologies.com/service/flexcloud',
    demo: ''
  },
  'esigner': {
    name: 'eSigner.NET',
    value: 'secure digital signature solutions, document authentication, and compliance-ready e-signing',
    brochure: 'https://www.netgainstechnologies.com/service/esigner',
    page: 'https://www.netgainstechnologies.com/service/esigner',
    demo: ''
  },
  'trove': {
    name: 'Trove',
    value: 'comprehensive email archiving, advanced eDiscovery, and long-term data retention',
    brochure: 'https://www.netgainstechnologies.com/service/trove',
    page: 'https://www.netgainstechnologies.com/service/trove',
    demo: ''
  },
  'trovem365': {
    name: 'Trove.M365',
    value: 'Microsoft 365 email archiving, seamless integration, and compliance-ready retention policies',
    brochure: 'https://www.netgainstechnologies.com/service/trovem365',
    page: 'https://www.netgainstechnologies.com/service/trovem365',
    demo: ''
  },
  'Other': {
    name: 'NetGains Solutions',
    value: 'innovative IT solutions, cloud services, and enterprise technology',
    brochure: 'https://www.netgainstechnologies.com/service',
    page: 'https://www.netgainstechnologies.com/service',
    demo: ''
  }
};

/**
 * Generate user confirmation email HTML
 */
function generateUserConfirmationEmail(firstName, serviceDetails, formattedDate, smtpUser) {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Thank you for your interest in ${serviceDetails.name}</title>
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f5f5f5;">
  <table role="presentation" style="width: 100%; border-collapse: collapse;">
    <tr>
      <td style="padding: 40px 20px;">
        <table role="presentation" style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
          <!-- Header -->
          <tr>
            <td style="padding: 40px 40px 20px 40px; text-align: left; border-bottom: 3px solid #0060b4;">
              <h1 style="margin: 0; color: #0060b4; font-size: 24px; font-weight: 600;">NetGains Technologies</h1>
              <p style="margin: 8px 0 0 0; color: #666666; font-size: 14px;">Making IT Simple</p>
            </td>
          </tr>
          
          <!-- Date -->
          <tr>
            <td style="padding: 30px 40px 0 40px;">
              <p style="margin: 0; color: #666666; font-size: 14px;">Date: ${formattedDate}</p>
            </td>
          </tr>
          
          <!-- Main Content -->
          <tr>
            <td style="padding: 20px 40px;">
              <p style="margin: 0 0 20px 0; color: #333333; font-size: 16px; line-height: 1.6;">Dear ${firstName},</p>
              
              <p style="margin: 0 0 20px 0; color: #333333; font-size: 16px; line-height: 1.6;">
                Thank you for your interest in <strong>${serviceDetails.name}</strong>.
              </p>
              
              <p style="margin: 0 0 20px 0; color: #333333; font-size: 16px; line-height: 1.6;">
                We have received your enquiry and truly appreciate you taking the time to explore our SaaS offering. 
                ${serviceDetails.name} is designed to help organizations like yours with ${serviceDetails.value}.
              </p>
              
              <!-- Resources Section -->
              <div style="margin: 30px 0; padding: 25px; background-color: #f8f9fa; border-radius: 6px; border-left: 4px solid #0060b4;">
                <p style="margin: 0 0 15px 0; color: #333333; font-size: 16px; font-weight: 600;">
                  To help you evaluate the solution further, here are some useful resources:
                </p>
                <ul style="margin: 0; padding-left: 20px; color: #333333; font-size: 15px; line-height: 1.8;">
                  <li style="margin-bottom: 10px;">📄 <a href="${serviceDetails.brochure}" style="color: #0060b4; text-decoration: none;">Product Brochure</a></li>
                  <li style="margin-bottom: 10px;">🌐 <a href="${serviceDetails.page}" style="color: #0060b4; text-decoration: none;">Product Page</a></li>
                  ${serviceDetails.demo ? `<li style="margin-bottom: 10px;">🎥 <a href="${serviceDetails.demo}" style="color: #0060b4; text-decoration: none;">Overview / Demo</a></li>` : ''}
                </ul>
              </div>
              
              <p style="margin: 0 0 20px 0; color: #333333; font-size: 16px; line-height: 1.6;">
                If you would like a personalized walkthrough, pricing details, or have specific technical requirements, 
                simply reply to this email and our team will connect with you at the earliest.
              </p>
              
              <!-- About Section -->
              <div style="margin: 30px 0; padding: 25px; background-color: #f0f7ff; border-radius: 6px;">
                <p style="margin: 0 0 10px 0; color: #0060b4; font-size: 17px; font-weight: 600;">
                  About NetGains Technologies Pvt. Ltd.
                </p>
                <p style="margin: 0; color: #333333; font-size: 15px; line-height: 1.6;">
                  We are a trusted SaaS provider and cloud partner working with Microsoft, Google, and enterprises 
                  across industries to deliver secure, scalable, and compliance-ready solutions.
                </p>
              </div>
              
              <p style="margin: 30px 0 20px 0; color: #333333; font-size: 16px; line-height: 1.6;">
                We look forward to assisting you.
              </p>
              
              <p style="margin: 0 0 10px 0; color: #333333; font-size: 16px; line-height: 1.6;">
                Warm regards,
              </p>
              
              <p style="margin: 0; color: #333333; font-size: 16px; font-weight: 600; line-height: 1.6;">
                NetGains Sales Team<br>
                NetGains Technologies Pvt. Ltd.
              </p>
            </td>
          </tr>
          
          <!-- Footer -->
          <tr>
            <td style="padding: 30px 40px 40px 40px; border-top: 1px solid #e5e5e5;">
              <table role="presentation" style="width: 100%;">
                <tr>
                  <td style="padding-bottom: 15px;">
                    <p style="margin: 0 0 8px 0; color: #666666; font-size: 14px; line-height: 1.6;">
                      📞 <strong>Phone:</strong> +91 22 4896 6000
                    </p>
                    <p style="margin: 0 0 8px 0; color: #666666; font-size: 14px; line-height: 1.6;">
                      📧 <strong>Email:</strong> <a href="mailto:${smtpUser}" style="color: #0060b4; text-decoration: none;">${smtpUser}</a>
                    </p>
                    <p style="margin: 0 0 8px 0; color: #666666; font-size: 14px; line-height: 1.6;">
                      🌐 <strong>Website:</strong> <a href="https://www.netgainstechnologies.com" style="color: #0060b4; text-decoration: none;">www.netgainstechnologies.com</a>
                    </p>
                  </td>
                </tr>
                <tr>
                  <td style="padding-top: 15px; border-top: 1px solid #e5e5e5;">
                    <p style="margin: 0; color: #666666; font-size: 13px; line-height: 1.6;">
                      🏢 <strong>Address:</strong><br>
                      NetGains Technologies Pvt. Ltd.<br>
                      507, Star Plaza, Chinchpada, M.G. Road, Borivali East.,<br>
                      Mumbai – 400066, Maharashtra, India
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

/**
 * Generate sales team notification email HTML
 */
function generateSalesNotificationEmail(name, company, email, phone, serviceDetails, message, submissionId) {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>New Lead: ${name.split(' ')[0]} – ${serviceDetails.name}</title>
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f5f5f5;">
  <table role="presentation" style="width: 100%; border-collapse: collapse;">
    <tr>
      <td style="padding: 40px 20px;">
        <table role="presentation" style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
          <!-- Header -->
          <tr>
            <td style="padding: 30px 40px; text-align: left; background-color: #0060b4; border-radius: 8px 8px 0 0;">
              <h1 style="margin: 0; color: #ffffff; font-size: 22px; font-weight: 600;">🎯 New Lead Submission</h1>
            </td>
          </tr>
          
          <!-- Lead Details -->
          <tr>
            <td style="padding: 40px;">
              <table role="presentation" style="width: 100%; border-collapse: collapse;">
                <tr>
                  <td style="padding: 15px 0; border-bottom: 1px solid #e5e5e5;">
                    <p style="margin: 0 0 5px 0; color: #666666; font-size: 13px; text-transform: uppercase; letter-spacing: 0.5px;">Full Name</p>
                    <p style="margin: 0; color: #333333; font-size: 16px; font-weight: 600;">${name}</p>
                  </td>
                </tr>
                
                <tr>
                  <td style="padding: 15px 0; border-bottom: 1px solid #e5e5e5;">
                    <p style="margin: 0 0 5px 0; color: #666666; font-size: 13px; text-transform: uppercase; letter-spacing: 0.5px;">Company</p>
                    <p style="margin: 0; color: #333333; font-size: 16px; font-weight: 600;">${company || 'Not provided'}</p>
                  </td>
                </tr>
                
                <tr>
                  <td style="padding: 15px 0; border-bottom: 1px solid #e5e5e5;">
                    <p style="margin: 0 0 5px 0; color: #666666; font-size: 13px; text-transform: uppercase; letter-spacing: 0.5px;">Business Email</p>
                    <p style="margin: 0; color: #333333; font-size: 16px; font-weight: 600;">
                      <a href="mailto:${email}" style="color: #0060b4; text-decoration: none;">${email}</a>
                    </p>
                  </td>
                </tr>
                
                <tr>
                  <td style="padding: 15px 0; border-bottom: 1px solid #e5e5e5;">
                    <p style="margin: 0 0 5px 0; color: #666666; font-size: 13px; text-transform: uppercase; letter-spacing: 0.5px;">Phone</p>
                    <p style="margin: 0; color: #333333; font-size: 16px; font-weight: 600;">
                      <a href="tel:${phone}" style="color: #0060b4; text-decoration: none;">${phone || 'Not provided'}</a>
                    </p>
                  </td>
                </tr>
                
                <tr>
                  <td style="padding: 15px 0; border-bottom: 1px solid #e5e5e5;">
                    <p style="margin: 0 0 5px 0; color: #666666; font-size: 13px; text-transform: uppercase; letter-spacing: 0.5px;">Service of Interest</p>
                    <p style="margin: 0; color: #333333; font-size: 16px; font-weight: 600;">${serviceDetails.name}</p>
                  </td>
                </tr>
                
                <tr>
                  <td style="padding: 15px 0; border-bottom: 1px solid #e5e5e5;">
                    <p style="margin: 0 0 10px 0; color: #666666; font-size: 13px; text-transform: uppercase; letter-spacing: 0.5px;">Message</p>
                    <div style="margin: 0; padding: 15px; background-color: #f8f9fa; border-radius: 6px; border-left: 4px solid #0060b4;">
                      <p style="margin: 0; color: #333333; font-size: 15px; line-height: 1.6; white-space: pre-wrap;">${message}</p>
                    </div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          
          <!-- Footer -->
          <tr>
            <td style="padding: 30px 40px; border-top: 1px solid #e5e5e5; background-color: #f8f9fa; border-radius: 0 0 8px 8px;">
              <p style="margin: 0 0 8px 0; color: #666666; font-size: 13px;">
                <strong>Submitted:</strong> ${new Date().toLocaleString('en-US', { 
                  dateStyle: 'long', 
                  timeStyle: 'short' 
                })}
              </p>
              <p style="margin: 0; color: #666666; font-size: 13px;">
                <strong>Submission ID:</strong> ${submissionId}
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

/**
 * Send email with retry logic
 */
async function sendEmailWithRetry(mailOptions, maxRetries = 3, retryDelay = 2000) {
  let lastError = null;
  
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      console.log(`  → Attempt ${attempt}/${maxRetries} to send email to ${mailOptions.to}`);
      
      const info = await transporter.sendMail(mailOptions);
      
      console.log(`  ✓ Email sent successfully on attempt ${attempt}`);
      console.log(`    Message ID: ${info.messageId}`);
      console.log(`    Response: ${info.response}`);
      
      return info; // Success
      
    } catch (error) {
      lastError = error;
      console.error(`  ✗ Attempt ${attempt}/${maxRetries} failed:`, error.message);
      
      if (error.code) {
        console.error(`    Error Code: ${error.code}`);
      }
      
      if (attempt < maxRetries) {
        const delay = retryDelay * attempt; // Exponential backoff
        console.log(`    Waiting ${delay}ms before retry...`);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }
  
  // All retries failed
  throw new Error(
    `Failed to send email after ${maxRetries} attempts. Last error: ${lastError?.message}`
  );
}

/**
 * Process contact form submission and send emails
 */
async function processContactSubmission(submission) {
  console.log(`\n=== Processing Contact Submission ${submission.id} ===`);
  console.log(`  Name: ${submission.name}`);
  console.log(`  Email: ${submission.email}`);
  console.log(`  Service: ${submission.service}`);
  
  try {
    // Extract first name
    const firstName = submission.name.split(' ')[0];
    
    // Format date
    const formattedDate = new Date().toLocaleDateString('en-US', { 
      month: 'short', 
      day: '2-digit', 
      year: 'numeric' 
    });

    // Get service details
    const serviceDetails = SERVICE_MAP[submission.service] || SERVICE_MAP['Other'];

    // Generate and send user confirmation email
    console.log('\n→ Sending confirmation email to user...');
    const userEmailHtml = generateUserConfirmationEmail(
      firstName,
      serviceDetails,
      formattedDate,
      process.env.SMTP_USER
    );

    await sendEmailWithRetry({
      from: `"NetGains Sales" <${process.env.SMTP_USER}>`,
      to: submission.email,
      subject: `Thank you for your interest in ${serviceDetails.name}`,
      html: userEmailHtml,
    });

    console.log(`✓ Confirmation email sent to ${submission.email}`);

    // Generate and send sales team notification
    console.log('\n→ Sending notification to sales team...');
    const salesEmailHtml = generateSalesNotificationEmail(
      submission.name,
      submission.company,
      submission.email,
      submission.phone,
      serviceDetails,
      submission.message,
      submission.id
    );

    await sendEmailWithRetry({
      from: `"NetGains Sales" <${process.env.SMTP_USER}>`,
      to: process.env.SMTP_USER,
      subject: `Lead: ${firstName} – ${serviceDetails.name}`,
      html: salesEmailHtml,
    });

    console.log(`✓ Sales notification sent to ${process.env.SMTP_USER}`);
    console.log(`\n✓ Successfully processed submission ${submission.id}\n`);
    
    return true;
    
  } catch (error) {
    console.error(`\n❌ Failed to process submission ${submission.id}:`, error.message);
    return false;
  }
}
async function processCareerApplication(submission) {
  console.log(`\n=== Processing Career Application ${submission.id} ===`);
  console.log(`  Name: ${submission.fullName}`);
  console.log(`  Email: ${submission.email}`);
  console.log(`  Position: ${submission.position}`);

  try {

    let attachments = [];

    // Download resume from Supabase Storage if it exists
    if (submission.resumeStoragePath) {

      const { data, error } = await supabase.storage
        .from('make-db37aaf0-resumes')
        .download(submission.resumeStoragePath);

      if (error) {
        console.error("❌ Failed to download resume:", error.message);
      } else {

        const buffer = Buffer.from(await data.arrayBuffer());

        attachments = [
          {
            filename: submission.resumeFileName,
            content: buffer,
            contentType: submission.resumeFileType
          }
        ];
      }
    }

    await sendEmailWithRetry({
      from: `"NetGains Careers" <${process.env.SMTP_USER}>`,
      to: HR_RECIPIENTS,
      subject: `Career Application – ${submission.position}`,
      html: `
        <h2>New Career Application</h2>
        <p><b>Name:</b> ${submission.fullName}</p>
        <p><b>Email:</b> ${submission.email}</p>
        <p><b>Phone:</b> ${submission.phone}</p>
        <p><b>Position:</b> ${submission.position}</p>
        <p><b>Message:</b></p>
        <pre>${submission.message || ''}</pre>
      `,
      attachments: attachments
    });

    console.log(`✓ Career email sent`);

    return true;

  } catch (error) {
    console.error(`❌ Failed career email:`, error.message);
    return false;
  }
}
// async function processCareerApplication(submission) {
//   console.log(`\n=== Processing Career Application ${submission.id} ===`);
//   console.log(`  Name: ${submission.fullName}`);
//   console.log(`  Email: ${submission.email}`);
//   console.log(`  Position: ${submission.position}`);

//   try {

//     await sendEmailWithRetry({
//       from: `"NetGains Careers" <${process.env.SMTP_USER}>`,
//       to: HR_RECIPIENTS, // to: process.env.SMTP_USER,
//       subject: `Career Application – ${submission.position}`,
//       html: `
//         <h2>New Career Application</h2>
//         <p><b>Name:</b> ${submission.fullName}</p>
//         <p><b>Email:</b> ${submission.email}</p>
//         <p><b>Phone:</b> ${submission.phone}</p>
//         <p><b>Position:</b> ${submission.position}</p>
//         <p><b>Message:</b></p>
//         <pre>${submission.message || ''}</pre>
//       `,
//         attachments: submission.resumeBase64 ? [
//     {
//       filename: submission.resumeFileName,
//       content: Buffer.from(submission.resumeBase64, 'base64'),
//       contentType: submission.resumeFileType
//     }
//   ] : []
//     });

//     console.log(`✓ Career email sent`);

//     return true;

//   } catch (error) {
//     console.error(`❌ Failed career email:`, error.message);
//     return false;
//   }
// }
// Track processed submission IDs to avoid duplicates
const processedSubmissions = new Set();

/**
 * Poll Supabase KV store for new contact submissions
 */
async function pollForNewSubmissions() {
  try {
    // Fetch all contact submissions from KV store
    const { data, error } = await supabase
      .from('kv_store_db37aaf0')
      .select('key, value')
      .or('key.like.contact_submission:%,key.like.career_application:%')   //.like('key', 'contact_submission:%');
      .contains('value', { status: 'new' });
      
    if (error) {
      console.error('❌ Error fetching submissions:', error.message);
      return;
    }

    if (!data || data.length === 0) {
      // Only log this once on startup, not every poll
      if (!pollForNewSubmissions.hasLoggedNoData) {
        console.log('ℹ️  No contact submissions found in database yet. Waiting for submissions...');
        pollForNewSubmissions.hasLoggedNoData = true;
      }
      return;
    }

    // Log if we found submissions
    if (pollForNewSubmissions.hasLoggedNoData) {
      console.log(`✓ Found ${data.length} contact submission(s) in database`);
      pollForNewSubmissions.hasLoggedNoData = false;
    }

    // Process each submission
    for (const record of data) {
      // Parse the value if it's a string
      const submission = typeof record.value === 'string' 
        ? JSON.parse(record.value) 
        : record.value;

      // Skip if already processed (in memory)
      if (processedSubmissions.has(submission.id)) {
        continue;
      }

      // Skip if not in 'new' status (already processed in previous run)
      if (submission.status !== 'new') {
        processedSubmissions.add(submission.id);
        continue;
      }

      // // Found a new submission to process!
      // console.log(`\n🆕 New submission detected: ${submission.id}`);

      // // Process new submission
      // const success = await processContactSubmission(submission);

      console.log(`🆕 New submission detected: ${submission.id}`);

      let success = false;

      if (record.key.startsWith("contact_submission:")) {
        success = await processContactSubmission(submission);
      }

      if (record.key.startsWith("career_application:")) {
        success = await processCareerApplication(submission);
      }

      if (success) {

  // Mark as processed in memory
  processedSubmissions.add(submission.id);

  const updatedSubmission = {
    ...submission,
    status: 'emailed',
    emailSentAt: new Date().toISOString()
  };

  const { error: updateError } = await supabase
    .from('kv_store_db37aaf0')
    .update({ value: updatedSubmission })
    .eq('key', record.key);

  if (updateError) {
    console.error(`❌ Failed to update status for ${submission.id}:`, updateError.message);
  } else {
    console.log(`✓ Updated submission ${submission.id} status to 'emailed'`);
  }

} else {

  // Mark as processed so it does not retry forever
  processedSubmissions.add(submission.id);

  const failedSubmission = {
    ...submission,
    status: 'failed',
    emailFailedAt: new Date().toISOString()
  };

  const { error: updateError } = await supabase
    .from('kv_store_db37aaf0')
    .update({ value: failedSubmission })
    .eq('key', record.key);

  if (updateError) {
    console.error(`❌ Failed to mark ${submission.id} as failed:`, updateError.message);
  } else {
    console.log(`⚠ Submission ${submission.id} marked as FAILED`);
  }

}
    }

  } catch (error) {
    console.error('❌ Error in polling loop:', error.message);
    if (error.stack) {
      console.error('Stack trace:', error.stack);
    }
  }
}

// Add a flag to track if we've logged no data
pollForNewSubmissions.hasLoggedNoData = false;

// Express routes
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    service: 'NetGains Email Service',
    uptime: process.uptime(),
    processedCount: processedSubmissions.size
  });
});

app.get('/stats', (req, res) => {
  res.json({
    processedSubmissions: processedSubmissions.size,
    uptime: process.uptime(),
    smtpConfig: {
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT,
      user: process.env.SMTP_USER,
    }
  });
});

// Start polling
const POLL_INTERVAL = 10000; // Poll every 10 seconds

console.log('\n=== Email Service Ready ===');
console.log(`Polling Supabase every ${POLL_INTERVAL / 1000} seconds for new submissions...`);
console.log('Press Ctrl+C to stop\n');

// Start Express server
app.listen(PORT, () => {
  console.log(`✓ HTTP server listening on port ${PORT}`);
  console.log(`  Health check: http://localhost:${PORT}/health`);
  console.log(`  Statistics: http://localhost:${PORT}/stats\n`);
});

// Start polling loop
setInterval(pollForNewSubmissions, POLL_INTERVAL);

// Initial poll
pollForNewSubmissions();

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n\nShutting down email service...');
  console.log(`Processed ${processedSubmissions.size} submissions during this session.`);
  process.exit(0);
});