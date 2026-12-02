import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import * as kv from "./kv_store.tsx";
import { createClient } from "npm:@supabase/supabase-js@2";

// REMOVED: Email sending now handled by external Node.js server
// import { sendContactFormEmails } from "./email-service.tsx";

const app = new Hono();

// Initialize Supabase client
const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const supabase = createClient(supabaseUrl, supabaseServiceKey);

// Bucket name for resume storage
const RESUME_BUCKET = 'make-db37aaf0-resumes';

// Initialize storage bucket on startup
async function initializeStorage() {
  try {
    console.log('Checking if resume storage bucket exists...');
    const { data: buckets } = await supabase.storage.listBuckets();
    const bucketExists = buckets?.some(bucket => bucket.name === RESUME_BUCKET);
    
    if (!bucketExists) {
      console.log('Creating resume storage bucket...');
      const { data, error } = await supabase.storage.createBucket(RESUME_BUCKET, {
        public: false, // Private bucket for security
        fileSizeLimit: 5242880, // 5MB limit
      });
      
      if (error) {
        console.error('Error creating bucket:', error);
      } else {
        console.log('Resume storage bucket created successfully');
      }
    } else {
      console.log('Resume storage bucket already exists');
    }
  } catch (error) {
    console.error('Error initializing storage:', error);
  }
}

// Initialize storage on startup
initializeStorage();

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Health check endpoint
app.get("/make-server-db37aaf0/health", (c) => {
  return c.json({ status: "ok" });
});

// Partner application submission endpoint
app.post("/make-server-db37aaf0/partner-applications", async (c) => {
  try {
    console.log("Received partner application POST request");
    const body = await c.req.json();
    console.log("Partner application body:", JSON.stringify(body));
    
    // Validate required fields (website is optional)
    const { companyName, contactName, email, phone, website, partnerType, region } = body;
    
    if (!companyName || !contactName || !email || !phone || !partnerType || !region) {
      console.error("Partner application validation failed - missing required fields");
      console.error("Received:", { companyName, contactName, email, phone, website, partnerType, region });
      return c.json(
        { error: "Required fields: companyName, contactName, email, phone, partnerType, region" },
        400
      );
    }

    // Generate unique application ID
    const applicationId = `app_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
    console.log(`Generated application ID: ${applicationId}`);
    
    // Create application object with metadata
    const application = {
      id: applicationId,
      companyName,
      contactName,
      email,
      phone,
      website,
      partnerType,
      region,
      status: 'pending',
      submittedAt: new Date().toISOString(),
    };

    console.log(`Storing partner application in KV store with key: partner_application:${applicationId}`);
    // Store in KV store with prefix for easy retrieval
    await kv.set(`partner_application:${applicationId}`, application);
    console.log(`Successfully stored partner application: ${applicationId}`);

    console.log(`Partner application submitted: ${applicationId} from ${companyName}`);

    return c.json({
      success: true,
      applicationId,
      message: "Partner application submitted successfully"
    });

  } catch (error) {
    console.error("Error submitting partner application:", error);
    return c.json(
      { error: "Failed to submit partner application", details: error.message },
      500
    );
  }
});

// Get all partner applications (for admin dashboard)
app.get("/make-server-db37aaf0/partner-applications", async (c) => {
  try {
    console.log("Received GET request for partner applications");
    
    // Get all partner applications using prefix
    const applications = await kv.getByPrefix("partner_application:");
    console.log(`Found ${applications.length} partner applications in database`);
    console.log("Partner applications:", JSON.stringify(applications));

    // Sort by submission date (newest first)
    applications.sort((a, b) => {
      return new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime();
    });

    return c.json({
      success: true,
      count: applications.length,
      applications
    });

  } catch (error) {
    console.error("Error fetching partner applications:", error);
    return c.json(
      { error: "Failed to fetch partner applications", details: error.message },
      500
    );
  }
});

// Get single partner application by ID
app.get("/make-server-db37aaf0/partner-applications/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const application = await kv.get(`partner_application:${id}`);

    if (!application) {
      return c.json(
        { error: "Partner application not found" },
        404
      );
    }

    return c.json({
      success: true,
      application
    });

  } catch (error) {
    console.error("Error fetching partner application:", error);
    return c.json(
      { error: "Failed to fetch partner application", details: error.message },
      500
    );
  }
});

// Update partner application status and remarks
app.put("/make-server-db37aaf0/partner-applications/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const body = await c.req.json();
    const { status, remarks } = body;

    console.log(`Updating partner application ${id} with status: ${status}, remarks: ${remarks}`);

    // Get existing application
    const application = await kv.get(`partner_application:${id}`);

    if (!application) {
      return c.json(
        { error: "Partner application not found" },
        404
      );
    }

    // Update application with new status and remarks
    const updatedApplication = {
      ...application,
      status: status || application.status,
      remarks: remarks !== undefined ? remarks : application.remarks || '',
      updatedAt: new Date().toISOString()
    };

    // Save updated application
    await kv.set(`partner_application:${id}`, updatedApplication);

    console.log(`Successfully updated partner application: ${id}`);

    return c.json({
      success: true,
      application: updatedApplication,
      message: "Partner application updated successfully"
    });

  } catch (error) {
    console.error("Error updating partner application:", error);
    return c.json(
      { error: "Failed to update partner application", details: error.message },
      500
    );
  }
});

// Delete partner application
app.delete("/make-server-db37aaf0/partner-applications/:id", async (c) => {
  try {
    const id = c.req.param("id");
    console.log(`Deleting partner application: ${id}`);

    // Check if application exists
    const application = await kv.get(`partner_application:${id}`);

    if (!application) {
      return c.json(
        { error: "Partner application not found" },
        404
      );
    }

    // Delete from KV store
    await kv.del(`partner_application:${id}`);

    console.log(`Successfully deleted partner application: ${id}`);

    return c.json({
      success: true,
      message: "Partner application deleted successfully"
    });

  } catch (error) {
    console.error("Error deleting partner application:", error);
    return c.json(
      { error: "Failed to delete partner application", details: error.message },
      500
    );
  }
});

// Contact form submission endpoint
app.post("/make-server-db37aaf0/contact-submissions", async (c) => {
  try {
    const body = await c.req.json();
    
    // Validate required fields (Name, Business Email, Message are mandatory)
    const { name, email, phone, company, serviceOfInterest, message } = body;
    
    if (!name || !email || !message) {
      return c.json(
        { error: "Name, Business Email, and Message are required" },
        400
      );
    }

    // Generate unique submission ID
    const submissionId = `contact_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
    
    // Create submission object with metadata
    const submission = {
      id: submissionId,
      name,
      email,
      phone: phone || '',
      company: company || '',
      service: serviceOfInterest || '',
      message,
      status: 'new',
      submittedAt: new Date().toISOString(),
    };

    // Store in KV store with prefix for easy retrieval
    await kv.set(`contact_submission:${submissionId}`, submission);

    console.log(`✓ Contact submission saved to database: ${submissionId} from ${name} (${email})`);
    console.log(`→ Email notification will be sent by Node.js email service`);

    // EMAIL SENDING REMOVED - Now handled by external Node.js server
    // The Node.js server monitors the KV store and sends emails automatically
    /*
    try {
      await sendContactFormEmails(submission);
      console.log(`  Port: ${smtpPort}`);
      console.log(`  User: ${smtpUser || 'NOT SET'}`);
      console.log(`  Pass: ${smtpPass ? '***CONFIGURED***' : 'NOT SET'}`);

      // Validate SMTP configuration
      if (!smtpHost || !smtpUser || !smtpPass) {
        throw new Error(`Missing SMTP configuration. Required: SMTP_HOST, SMTP_USER, SMTP_PASS. Please configure environment variables.`);
      }

      // Configure SMTP transporter with environment variables
      console.log("Creating SMTP transporter...");
      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port: smtpPort,
        secure: smtpPort === 465, // true for port 465, false for other ports (use STARTTLS)
        auth: {
          user: smtpUser,
          pass: smtpPass,
        },
        // Additional options for better compatibility
        tls: {
          // Do not fail on invalid certificates (for self-signed certificates)
          rejectUnauthorized: false,
        },
        connectionTimeout: 30000, // 30 seconds
        greetingTimeout: 30000,
        socketTimeout: 30000,
      });

      console.log("✓ SMTP transporter created successfully");

      // Verify SMTP connection
      console.log("Verifying SMTP connection...");
      try {
        await transporter.verify();
        console.log("✓ SMTP connection verified successfully");
      } catch (verifyError) {
        console.error("⚠ SMTP connection verification failed:", verifyError);
        console.error("Proceeding with email sending anyway...");
      }

      // Extract first name from full name
      const firstName = name.split(' ')[0];
      
      // Format date as MMM DD, YYYY
      const submissionDate = new Date();
      const formattedDate = submissionDate.toLocaleDateString('en-US', { 
        month: 'short', 
        day: '2-digit', 
        year: 'numeric' 
      });

      // Comprehensive service mapping with all required fields
      const serviceMap = {
        // Product Services
        'officeconnect': {
          name: 'OfficeConnect',
          value: 'seamless Microsoft 365 and Google Workspace integration, enhanced collaboration, and unified productivity',
          brochure: 'https://www.netgainstechnologies.com/services/officeconnect',
          page: 'https://www.netgainstechnologies.com/services/officeconnect',
          demo: ''
        },
        'smarthybrid': {
          name: 'SmartHybrid',
          value: 'intelligent hybrid email solutions, seamless cloud migration, and unified communication management',
          brochure: 'https://www.netgainstechnologies.com/services/smarthybrid',
          page: 'https://www.netgainstechnologies.com/services/smarthybrid',
          demo: ''
        },
        'm3c': {
          name: 'M3C Quantum',
          value: 'advanced email archiving, compliance-ready data retention, and intelligent search capabilities',
          brochure: 'https://www.netgainstechnologies.com/services/m3c',
          page: 'https://www.netgainstechnologies.com/services/m3c',
          demo: ''
        },
        'googleworkspace': {
          name: 'Google Workspace',
          value: 'cloud-based productivity suite, real-time collaboration tools, and enterprise-grade security',
          brochure: 'https://www.netgainstechnologies.com/services/googleworkspace',
          page: 'https://www.netgainstechnologies.com/services/googleworkspace',
          demo: ''
        },
        'microsoft365': {
          name: 'Microsoft 365',
          value: 'comprehensive cloud productivity, advanced security features, and seamless business integration',
          brochure: 'https://www.netgainstechnologies.com/services/microsoft365',
          page: 'https://www.netgainstechnologies.com/services/microsoft365',
          demo: ''
        },
        'spamfence': {
          name: 'SpamFence',
          value: 'advanced spam filtering, email threat protection, and real-time security monitoring',
          brochure: 'https://www.netgainstechnologies.com/services/spamfence',
          page: 'https://www.netgainstechnologies.com/services/spamfence',
          demo: ''
        },
        'wafence': {
          name: 'WaFence',
          value: 'enterprise WhatsApp archiving, compliance-ready messaging retention, and secure communication management',
          brochure: 'https://www.netgainstechnologies.com/services/wafence',
          page: 'https://www.netgainstechnologies.com/services/wafence',
          demo: ''
        },
        'dlp': {
          name: 'DLP (Data Loss Prevention)',
          value: 'comprehensive data protection, sensitive information security, and regulatory compliance',
          brochure: 'https://www.netgainstechnologies.com/services/dlp',
          page: 'https://www.netgainstechnologies.com/services/dlp',
          demo: ''
        },
        'promo': {
          name: 'M3C Promo',
          value: 'special promotional email archiving solutions with enterprise-grade features',
          brochure: 'https://www.netgainstechnologies.com/services/m3c',
          page: 'https://www.netgainstechnologies.com/services/m3c',
          demo: ''
        },
        'dnssync': {
          name: 'DNSSync',
          value: 'automated DNS management, seamless email routing, and reliable mail flow optimization',
          brochure: 'https://www.netgainstechnologies.com/services/dnssync',
          page: 'https://www.netgainstechnologies.com/services/dnssync',
          demo: ''
        },
        'flexcloud': {
          name: 'FlexCloud Platform',
          value: 'flexible cloud infrastructure, scalable hosting solutions, and enterprise-grade reliability',
          brochure: 'https://www.netgainstechnologies.com/services/flexcloud',
          page: 'https://www.netgainstechnologies.com/services/flexcloud',
          demo: ''
        },
        'esigner': {
          name: 'eSigner.NET',
          value: 'secure digital signature solutions, document authentication, and compliance-ready e-signing',
          brochure: 'https://www.netgainstechnologies.com/services/esigner',
          page: 'https://www.netgainstechnologies.com/services/esigner',
          demo: ''
        },
        'trove': {
          name: 'Trove',
          value: 'comprehensive email archiving, advanced eDiscovery, and long-term data retention',
          brochure: 'https://www.netgainstechnologies.com/services/trove',
          page: 'https://www.netgainstechnologies.com/services/trove',
          demo: ''
        },
        'trovem365': {
          name: 'Trove.M365',
          value: 'Microsoft 365 email archiving, seamless integration, and compliance-ready retention policies',
          brochure: 'https://www.netgainstechnologies.com/services/trovem365',
          page: 'https://www.netgainstechnologies.com/services/trovem365',
          demo: ''
        },
        // Legacy/Generic categories (for backward compatibility)
        'Email Security': {
          name: 'Email Security Solutions',
          value: 'advanced email threat protection, phishing defense, and secure communication',
          brochure: 'https://www.netgainstechnologies.com/services/email-security',
          page: 'https://www.netgainstechnologies.com/services/email-security',
          demo: ''
        },
        'Data Archival': {
          name: 'Data Archival Solutions',
          value: 'compliance-ready data archival, regulatory compliance, and long-term data retention',
          brochure: 'https://www.netgainstechnologies.com/services/data-archival',
          page: 'https://www.netgainstechnologies.com/services/data-archival',
          demo: ''
        },
        'Cloud Productivity': {
          name: 'Cloud Productivity Solutions',
          value: 'cloud productivity enhancement, seamless collaboration, and digital transformation',
          brochure: 'https://www.netgainstechnologies.com/services/cloud-productivity',
          page: 'https://www.netgainstechnologies.com/services/cloud-productivity',
          demo: ''
        },
        'IT Infrastructure': {
          name: 'IT Infrastructure Services',
          value: 'robust IT infrastructure, scalable solutions, and enterprise-grade reliability',
          brochure: 'https://www.netgainstechnologies.com/services/it-infrastructure',
          page: 'https://www.netgainstechnologies.com/services/it-infrastructure',
          demo: ''
        },
        'Consulting': {
          name: 'IT Consulting Services',
          value: 'strategic IT consulting, digital transformation, and technology optimization',
          brochure: 'https://www.netgainstechnologies.com/services/consulting',
          page: 'https://www.netgainstechnologies.com/services/consulting',
          demo: ''
        },
        'Other': {
          name: 'NetGains Solutions',
          value: 'innovative IT solutions, cloud services, and enterprise technology',
          brochure: 'https://www.netgainstechnologies.com/services',
          page: 'https://www.netgainstechnologies.com/services',
          demo: ''
        }
      };

      // Get service details or use default
      const serviceDetails = serviceMap[serviceOfInterest] || serviceMap['Other'];

      // Email 1: Send user confirmation email with HTML template
      const userEmailHtml = `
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
                      507, Star Plaza, Chinchpada, <br>
                      M.G. Road, Borivali East,<br>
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

      await transporter.sendMail({
        from: '"Netgains Sales" <saleslead@netgainstechnologies.com>',
        to: email,
        subject: `Thank you for your interest in ${serviceDetails.name}`,
        html: userEmailHtml,
      });

      console.log(`Confirmation email sent to ${email} for submission ${submissionId}`);

      // Email 2: Send internal lead notification to sales team
      const salesEmailHtml = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>New Lead: ${firstName} – ${serviceDetails.name}</title>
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

      await transporter.sendMail({
        from: '"Netgains Sales" <saleslead@netgainstechnologies.com>',
        to: "saleslead@netgainstechnologies.com",
        subject: `Lead: ${firstName} – ${serviceDetails.name}`,
        html: salesEmailHtml,
      });

      console.log(`Sales notification email sent to saleslead@netgainstechnologies.com for submission ${submissionId}`);

    } catch (emailError) {
      // Log email error but don't fail the entire submission
      console.error(`Error sending emails for submission ${submissionId}:`, emailError);
      // Still return success since the submission was saved
    }
    */

    return c.json({
      success: true,
      submissionId,
      message: "Thank you! Your enquiry has been submitted successfully."
    });

  } catch (error) {
    console.error("Error submitting contact form:", error);
    return c.json(
      { error: "Something went wrong. Please try again later.", details: error.message },
      500
    );
  }
});

// Get all contact submissions (for admin dashboard)
app.get("/make-server-db37aaf0/contact-submissions", async (c) => {
  try {
    // Get all contact submissions using prefix
    const submissions = await kv.getByPrefix("contact_submission:");

    // Sort by submission date (newest first)
    submissions.sort((a, b) => {
      return new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime();
    });

    return c.json({
      success: true,
      count: submissions.length,
      submissions
    });

  } catch (error) {
    console.error("Error fetching contact submissions:", error);
    return c.json(
      { error: "Failed to fetch contact submissions", details: error.message },
      500
    );
  }
});

// Get single contact submission by ID
app.get("/make-server-db37aaf0/contact-submissions/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const submission = await kv.get(`contact_submission:${id}`);

    if (!submission) {
      return c.json(
        { error: "Contact submission not found" },
        404
      );
    }

    return c.json({
      success: true,
      submission
    });

  } catch (error) {
    console.error("Error fetching contact submission:", error);
    return c.json(
      { error: "Failed to fetch contact submission", details: error.message },
      500
    );
  }
});

// Update contact submission status and remarks
app.put("/make-server-db37aaf0/contact-submissions/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const body = await c.req.json();
    const { status, remarks } = body;

    console.log(`Updating contact submission ${id} with status: ${status}, remarks: ${remarks}`);

    // Get existing submission
    const submission = await kv.get(`contact_submission:${id}`);

    if (!submission) {
      return c.json(
        { error: "Contact submission not found" },
        404
      );
    }

    // Update submission with new status and remarks
    const updatedSubmission = {
      ...submission,
      status: status || submission.status,
      remarks: remarks !== undefined ? remarks : submission.remarks || '',
      updatedAt: new Date().toISOString()
    };

    // Save updated submission
    await kv.set(`contact_submission:${id}`, updatedSubmission);

    console.log(`Successfully updated contact submission: ${id}`);

    return c.json({
      success: true,
      submission: updatedSubmission,
      message: "Contact submission updated successfully"
    });

  } catch (error) {
    console.error("Error updating contact submission:", error);
    return c.json(
      { error: "Failed to update contact submission", details: error.message },
      500
    );
  }
});

// Delete contact submission
app.delete("/make-server-db37aaf0/contact-submissions/:id", async (c) => {
  try {
    const id = c.req.param("id");
    console.log(`Deleting contact submission: ${id}`);

    // Check if submission exists
    const submission = await kv.get(`contact_submission:${id}`);

    if (!submission) {
      return c.json(
        { error: "Contact submission not found" },
        404
      );
    }

    // Delete from KV store
    await kv.del(`contact_submission:${id}`);

    console.log(`Successfully deleted contact submission: ${id}`);

    return c.json({
      success: true,
      message: "Contact submission deleted successfully"
    });

  } catch (error) {
    console.error("Error deleting contact submission:", error);
    return c.json(
      { error: "Failed to delete contact submission", details: error.message },
      500
    );
  }
});

// Career application submission endpoint
app.post("/make-server-db37aaf0/career-applications", async (c) => {
  try {
    console.log("Received career application POST request");
    const body = await c.req.json();
    
    // Validate required fields
    const { fullName, email, phone, position, message, resumeFileName, resumeFileType, resumeFileSize, resumeBase64 } = body;
    
    if (!fullName || !email || !phone || !position || !resumeFileName || !resumeBase64) {
      console.error("Career application validation failed - missing required fields");
      return c.json(
        { error: "Required fields: fullName, email, phone, position, resume" },
        400
      );
    }

    // Generate unique application ID
    const applicationId = `career_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
    console.log(`Generated career application ID: ${applicationId}`);
    
    // Upload resume to Supabase Storage
    console.log(`Uploading resume to Supabase Storage: ${resumeFileName}`);
    
    // Convert base64 to Uint8Array
    const base64Data = resumeBase64;
    const binaryString = atob(base64Data);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    
    // Create unique file path
    const fileExtension = resumeFileName.split('.').pop();
    const storagePath = `${applicationId}/${resumeFileName}`;
    
    // Upload to Supabase Storage
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from(RESUME_BUCKET)
      .upload(storagePath, bytes, {
        contentType: resumeFileType,
        upsert: false
      });
    
    if (uploadError) {
      console.error('Error uploading resume to storage:', uploadError);
      return c.json(
        { error: "Failed to upload resume file", details: uploadError.message },
        500
      );
    }
    
    console.log(`Successfully uploaded resume to storage: ${storagePath}`);
    
    // Create application object with storage path (NOT base64)
    const application = {
      id: applicationId,
      fullName,
      email,
      phone,
      position,
      message: message || '',
      resumeFileName,
      resumeFileType,
      resumeFileSize,
      resumeStoragePath: storagePath, // Store path instead of base64
      status: 'new',
      submittedAt: new Date().toISOString(),
    };

    console.log(`Storing career application in KV store with key: career_application:${applicationId}`);
    // Store in KV store with prefix for easy retrieval
    await kv.set(`career_application:${applicationId}`, application);
    console.log(`Successfully stored career application: ${applicationId}`);

    // Send email notifications after successful storage
    try {
      console.log('🔔 [EMAIL] Starting email notification process for career application...');
      console.log(`🔔 [EMAIL] Application ID: ${applicationId}`);
      console.log(`🔔 [EMAIL] Candidate: ${fullName} (${email})`);
      
      // Check if SMTP password is configured
      const smtpPassword = Deno.env.get('SMTP_PASS');
      if (!smtpPassword) {
        throw new Error('SMTP_PASS environment variable is not set');
      }
      console.log('🔔 [EMAIL] SMTP_PASS is configured');
      
      // Configure SMTP transporter
      console.log('🔔 [EMAIL] Creating SMTP transporter...');
      const transporter = nodemailer.createTransport({
        host: "secure.netgains.in",
        port: 587,
        secure: false, // TLS
        requireTLS: true,
        auth: {
          user: "saleslead@netgainstechnologies.com",
          pass: smtpPassword,
        },
        tls: {
          rejectUnauthorized: false,
          minVersion: "TLSv1.2"
        },
        connectionTimeout: 60000,
        greetingTimeout: 60000,
        socketTimeout: 60000
      });
      console.log('🔔 [EMAIL] SMTP transporter created successfully');

      // Format submission date and time
      const submissionDate = new Date();
      const formattedDate = submissionDate.toLocaleDateString('en-US', { 
        month: 'long', 
        day: '2-digit', 
        year: 'numeric' 
      });
      const formattedTime = submissionDate.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      });

      // Format position for display
      const positionMap: { [key: string]: string } = {
        'software-engineer': 'Software Engineer',
        'senior-software-engineer': 'Senior Software Engineer',
        'devops-engineer': 'DevOps Engineer',
        'system-administrator': 'System Administrator',
        'network-engineer': 'Network Engineer',
        'security-engineer': 'Security Engineer',
        'technical-support': 'Technical Support Specialist',
        'sales-executive': 'Sales Executive',
        'business-development': 'Business Development Manager',
        'product-manager': 'Product Manager',
        'ui-ux-designer': 'UI/UX Designer',
        'qa-engineer': 'QA Engineer',
        'internship': 'Internship',
        'other': 'Other'
      };
      const positionDisplay = positionMap[position] || position;

      // Create professional HTML email
      const htmlContent = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>New Resume Submission</title>
</head>
<body style="margin: 0; padding: 0; font-family: Arial, sans-serif; background-color: #f4f4f4;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f4f4f4; padding: 20px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
          <!-- Header -->
          <tr>
            <td style="background: linear-gradient(135deg, #ea580c 0%, #f97316 100%); padding: 30px; text-align: center;">
              <h1 style="margin: 0; color: #ffffff; font-size: 24px; font-weight: 600;">New Resume Submission</h1>
              <p style="margin: 10px 0 0 0; color: #ffffff; font-size: 14px; opacity: 0.9;">Careers Page - NetGains Technologies</p>
            </td>
          </tr>
          
          <!-- Content -->
          <tr>
            <td style="padding: 40px 30px;">
              <h2 style="margin: 0 0 20px 0; color: #111827; font-size: 18px; font-weight: 600;">Candidate Information</h2>
              
              <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom: 30px;">
                <tr>
                  <td style="padding: 12px 0; border-bottom: 1px solid #e5e7eb;">
                    <strong style="color: #374151; font-size: 14px;">Full Name:</strong>
                  </td>
                  <td style="padding: 12px 0; border-bottom: 1px solid #e5e7eb; text-align: right;">
                    <span style="color: #111827; font-size: 14px;">${fullName}</span>
                  </td>
                </tr>
                <tr>
                  <td style="padding: 12px 0; border-bottom: 1px solid #e5e7eb;">
                    <strong style="color: #374151; font-size: 14px;">Email Address:</strong>
                  </td>
                  <td style="padding: 12px 0; border-bottom: 1px solid #e5e7eb; text-align: right;">
                    <a href="mailto:${email}" style="color: #0060b4; font-size: 14px; text-decoration: none;">${email}</a>
                  </td>
                </tr>
                <tr>
                  <td style="padding: 12px 0; border-bottom: 1px solid #e5e7eb;">
                    <strong style="color: #374151; font-size: 14px;">Phone Number:</strong>
                  </td>
                  <td style="padding: 12px 0; border-bottom: 1px solid #e5e7eb; text-align: right;">
                    <a href="tel:${phone}" style="color: #0060b4; font-size: 14px; text-decoration: none;">${phone}</a>
                  </td>
                </tr>
                <tr>
                  <td style="padding: 12px 0; border-bottom: 1px solid #e5e7eb;">
                    <strong style="color: #374151; font-size: 14px;">Position Applied For:</strong>
                  </td>
                  <td style="padding: 12px 0; border-bottom: 1px solid #e5e7eb; text-align: right;">
                    <span style="color: #111827; font-size: 14px; font-weight: 600;">${positionDisplay}</span>
                  </td>
                </tr>
                <tr>
                  <td style="padding: 12px 0; border-bottom: 1px solid #e5e7eb;">
                    <strong style="color: #374151; font-size: 14px;">Submission Date:</strong>
                  </td>
                  <td style="padding: 12px 0; border-bottom: 1px solid #e5e7eb; text-align: right;">
                    <span style="color: #111827; font-size: 14px;">${formattedDate} at ${formattedTime}</span>
                  </td>
                </tr>
                <tr>
                  <td style="padding: 12px 0;">
                    <strong style="color: #374151; font-size: 14px;">Resume File:</strong>
                  </td>
                  <td style="padding: 12px 0; text-align: right;">
                    <span style="color: #111827; font-size: 14px;">${resumeFileName}</span>
                  </td>
                </tr>
              </table>
              
              ${message ? `
              <div style="background-color: #f9fafb; border-left: 4px solid #ea580c; padding: 16px; margin-bottom: 30px; border-radius: 4px;">
                <h3 style="margin: 0 0 10px 0; color: #111827; font-size: 14px; font-weight: 600;">Message/Notes:</h3>
                <p style="margin: 0; color: #374151; font-size: 14px; line-height: 1.6; white-space: pre-wrap;">${message}</p>
              </div>
              ` : ''}
              
              <div style="background-color: #fef3c7; border: 1px solid #fbbf24; padding: 16px; border-radius: 4px; margin-bottom: 20px;">
                <p style="margin: 0; color: #92400e; font-size: 13px; line-height: 1.5;">
                  <strong>📎 Resume Attached:</strong> The candidate's resume (${resumeFileName}) is attached to this email for your review.
                </p>
              </div>
              
              <p style="margin: 0; color: #6b7280; font-size: 13px; line-height: 1.6;">
                This is an automated notification from the NetGains Technologies Careers page. 
                Please review the application and respond to the candidate at your earliest convenience.
              </p>
            </td>
          </tr>
          
          <!-- Footer -->
          <tr>
            <td style="background-color: #f9fafb; padding: 20px 30px; text-align: center; border-top: 1px solid #e5e7eb;">
              <p style="margin: 0; color: #6b7280; font-size: 12px;">
                NetGains Technologies Pvt. Ltd.<br>
                <a href="https://www.netgainstechnologies.com" style="color: #0060b4; text-decoration: none;">www.netgainstechnologies.com</a>
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
      `;

      // Plain text version for email clients that don't support HTML
      const textContent = `
NEW RESUME SUBMISSION - CAREERS PAGE
=====================================

CANDIDATE INFORMATION
--------------------
Full Name: ${fullName}
Email Address: ${email}
Phone Number: ${phone}
Position Applied For: ${positionDisplay}
Submission Date: ${formattedDate} at ${formattedTime}
Resume File: ${resumeFileName}

${message ? `MESSAGE/NOTES:\n${message}\n` : ''}
---

The candidate's resume is attached to this email for your review.

This is an automated notification from the NetGains Technologies Careers page.

---
NetGains Technologies Pvt. Ltd.
www.netgainstechnologies.com
      `;

      // Email options with resume attachment
      const mailOptions = {
        from: {
          name: 'NetGains Careers',
          address: 'saleslead@netgainstechnologies.com'
        },
        to: ['amar.h@netgainstechnologies.com', 'siddhant.s@netgainstechnologies.com', 'juhita.v@netgainstechnologies.com'],
        subject: 'New Resume Submission – Careers Page',
        text: textContent,
        html: htmlContent,
        attachments: [
          {
            filename: resumeFileName,
            content: bytes,
            contentType: resumeFileType
          }
        ]
      };

      // Send the email
      console.log('🔔 [EMAIL] Sending email to:', mailOptions.to);
      console.log('🔔 [EMAIL] Email subject:', mailOptions.subject);
      console.log('🔔 [EMAIL] Attachment filename:', resumeFileName);
      const info = await transporter.sendMail(mailOptions);
      console.log(`✅ [EMAIL] Email notification sent successfully!`);
      console.log(`✅ [EMAIL] Recipients: amar.h@netgainstechnologies.com, siddhant.s@netgainstechnologies.com, juhita.v@netgainstechnologies.com`);
      console.log(`✅ [EMAIL] Message ID: ${info.messageId}`);
      console.log(`✅ [EMAIL] Response: ${info.response}`);
      
    } catch (emailError) {
      // Log email error but don't fail the request
      console.error('❌ [EMAIL] Failed to send email notification (application was still saved)');
      console.error('❌ [EMAIL] Error type:', emailError.constructor.name);
      console.error('❌ [EMAIL] Error message:', emailError.message);
      console.error('❌ [EMAIL] Full error:', emailError);
      if (emailError.code) {
        console.error('❌ [EMAIL] Error code:', emailError.code);
      }
      if (emailError.command) {
        console.error('❌ [EMAIL] Failed SMTP command:', emailError.command);
      }
    }

    return c.json({
      success: true,
      applicationId,
      message: "Career application submitted successfully"
    });

  } catch (error) {
    console.error("Error submitting career application:", error);
    return c.json(
      { error: "Failed to submit career application", details: error.message },
      500
    );
  }
});

// Get all career applications (for admin dashboard)
app.get("/make-server-db37aaf0/career-applications", async (c) => {
  try {
    console.log("Received GET request for career applications");
    
    // Get all career applications using prefix
    const applications = await kv.getByPrefix("career_application:");
    console.log(`Found ${applications.length} career applications in database`);

    // Sort by submission date (newest first)
    applications.sort((a, b) => {
      return new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime();
    });

    return c.json({
      success: true,
      count: applications.length,
      applications
    });

  } catch (error) {
    console.error("Error fetching career applications:", error);
    return c.json(
      { error: "Failed to fetch career applications", details: error.message },
      500
    );
  }
});

// Get single career application by ID
app.get("/make-server-db37aaf0/career-applications/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const application = await kv.get(`career_application:${id}`);

    if (!application) {
      return c.json(
        { error: "Career application not found" },
        404
      );
    }

    // Generate signed URL for resume download if storage path exists
    let resumeDownloadUrl = null;
    if (application.resumeStoragePath) {
      const { data: signedUrlData, error: signedUrlError } = await supabase.storage
        .from(RESUME_BUCKET)
        .createSignedUrl(application.resumeStoragePath, 3600); // 1 hour expiry
      
      if (!signedUrlError && signedUrlData) {
        resumeDownloadUrl = signedUrlData.signedUrl;
      } else {
        console.error('Error creating signed URL:', signedUrlError);
      }
    }

    return c.json({
      success: true,
      application: {
        ...application,
        resumeDownloadUrl // Add download URL to response
      }
    });

  } catch (error) {
    console.error("Error fetching career application:", error);
    return c.json(
      { error: "Failed to fetch career application", details: error.message },
      500
    );
  }
});

// Update career application status and remarks
app.put("/make-server-db37aaf0/career-applications/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const body = await c.req.json();
    const { status, remarks } = body;

    console.log(`Updating career application ${id} with status: ${status}, remarks: ${remarks}`);

    // Get existing application
    const application = await kv.get(`career_application:${id}`);

    if (!application) {
      return c.json(
        { error: "Career application not found" },
        404
      );
    }

    // Update application with new status and remarks
    const updatedApplication = {
      ...application,
      status: status || application.status,
      remarks: remarks !== undefined ? remarks : application.remarks || '',
      updatedAt: new Date().toISOString()
    };

    // Save updated application
    await kv.set(`career_application:${id}`, updatedApplication);

    console.log(`Successfully updated career application: ${id}`);

    return c.json({
      success: true,
      application: updatedApplication,
      message: "Career application updated successfully"
    });

  } catch (error) {
    console.error("Error updating career application:", error);
    return c.json(
      { error: "Failed to update career application", details: error.message },
      500
    );
  }
});

// Delete career application
app.delete("/make-server-db37aaf0/career-applications/:id", async (c) => {
  try {
    const id = c.req.param("id");
    console.log(`Deleting career application: ${id}`);

    // Check if application exists
    const application = await kv.get(`career_application:${id}`);

    if (!application) {
      return c.json(
        { error: "Career application not found" },
        404
      );
    }

    // Delete resume file from Supabase Storage if it exists
    if (application.resumeStoragePath) {
      console.log(`Deleting resume from storage: ${application.resumeStoragePath}`);
      const { error: deleteError } = await supabase.storage
        .from(RESUME_BUCKET)
        .remove([application.resumeStoragePath]);
      
      if (deleteError) {
        console.error('Error deleting resume from storage:', deleteError);
        // Continue with deletion even if storage delete fails
      } else {
        console.log(`Successfully deleted resume from storage`);
      }
    }

    // Delete from KV store
    await kv.del(`career_application:${id}`);

    console.log(`Successfully deleted career application: ${id}`);

    return c.json({
      success: true,
      message: "Career application deleted successfully"
    });

  } catch (error) {
    console.error("Error deleting career application:", error);
    return c.json(
      { error: "Failed to delete career application", details: error.message },
      500
    );
  }
});

// Blog comment submission endpoint
app.post("/make-server-db37aaf0/blog-comments", async (c) => {
  try {
    console.log("Received blog comment POST request");
    const body = await c.req.json();
    
    // Validate required fields
    const { name, email, comment, articleSlug, articleTitle } = body;
    
    if (!name || !email || !comment || !articleSlug) {
      console.error("Blog comment validation failed - missing required fields");
      return c.json(
        { error: "Required fields: name, email, comment, articleSlug" },
        400
      );
    }

    // Generate unique comment ID
    const commentId = `comment_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
    console.log(`Generated blog comment ID: ${commentId}`);
    
    // Create comment object with metadata
    const blogComment = {
      id: commentId,
      name,
      email,
      comment,
      articleSlug,
      articleTitle: articleTitle || 'Unknown Article',
      status: 'pending',
      submittedAt: new Date().toISOString(),
    };

    console.log(`Storing blog comment in KV store with key: blog_comment:${commentId}`);
    // Store in KV store with prefix for easy retrieval
    await kv.set(`blog_comment:${commentId}`, blogComment);
    console.log(`Successfully stored blog comment: ${commentId}`);

    return c.json({
      success: true,
      commentId,
      message: "Blog comment submitted successfully"
    });

  } catch (error) {
    console.error("Error submitting blog comment:", error);
    return c.json(
      { error: "Failed to submit blog comment", details: error.message },
      500
    );
  }
});

// Get all blog comments (for admin dashboard)
app.get("/make-server-db37aaf0/blog-comments", async (c) => {
  try {
    console.log("Received GET request for blog comments");
    
    // Get all blog comments using prefix
    const comments = await kv.getByPrefix("blog_comment:");
    console.log(`Found ${comments.length} blog comments in database`);

    // Sort by submission date (newest first)
    comments.sort((a, b) => {
      return new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime();
    });

    return c.json({
      success: true,
      count: comments.length,
      comments
    });

  } catch (error) {
    console.error("Error fetching blog comments:", error);
    return c.json(
      { error: "Failed to fetch blog comments", details: error.message },
      500
    );
  }
});

// Get single blog comment by ID
app.get("/make-server-db37aaf0/blog-comments/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const comment = await kv.get(`blog_comment:${id}`);

    if (!comment) {
      return c.json(
        { error: "Blog comment not found" },
        404
      );
    }

    return c.json({
      success: true,
      comment
    });

  } catch (error) {
    console.error("Error fetching blog comment:", error);
    return c.json(
      { error: "Failed to fetch blog comment", details: error.message },
      500
    );
  }
});

// Update blog comment status and admin reply
app.put("/make-server-db37aaf0/blog-comments/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const body = await c.req.json();
    const { status, adminReply } = body;

    console.log(`Updating blog comment ${id} with status: ${status}, adminReply: ${adminReply}`);

    // Get existing comment
    const comment = await kv.get(`blog_comment:${id}`);

    if (!comment) {
      return c.json(
        { error: "Blog comment not found" },
        404
      );
    }

    // Update comment with new status and admin reply
    const updatedComment = {
      ...comment,
      status: status || comment.status,
      adminReply: adminReply !== undefined ? adminReply : comment.adminReply || '',
      updatedAt: new Date().toISOString()
    };

    // Save updated comment
    await kv.set(`blog_comment:${id}`, updatedComment);

    console.log(`Successfully updated blog comment: ${id}`);

    return c.json({
      success: true,
      comment: updatedComment,
      message: "Blog comment updated successfully"
    });

  } catch (error) {
    console.error("Error updating blog comment:", error);
    return c.json(
      { error: "Failed to update blog comment", details: error.message },
      500
    );
  }
});

// Delete blog comment
app.delete("/make-server-db37aaf0/blog-comments/:id", async (c) => {
  try {
    const id = c.req.param("id");
    console.log(`Deleting blog comment: ${id}`);

    // Check if comment exists
    const comment = await kv.get(`blog_comment:${id}`);

    if (!comment) {
      return c.json(
        { error: "Blog comment not found" },
        404
      );
    }

    // Delete from KV store
    await kv.del(`blog_comment:${id}`);

    console.log(`Successfully deleted blog comment: ${id}`);

    return c.json({
      success: true,
      message: "Blog comment deleted successfully"
    });

  } catch (error) {
    console.error("Error deleting blog comment:", error);
    return c.json(
      { error: "Failed to delete blog comment", details: error.message },
      500
    );
  }
});

// Get published comments for a specific article (public endpoint)
app.get("/make-server-db37aaf0/blog-comments/article/:slug", async (c) => {
  try {
    const slug = c.req.param("slug");
    console.log(`Received GET request for published comments on article: ${slug}`);
    
    // Get all blog comments using prefix
    const allComments = await kv.getByPrefix("blog_comment:");
    console.log(`Found ${allComments.length} total blog comments in database`);
    
    // Filter for this article and published status
    const publishedComments = allComments.filter(comment => 
      comment.articleSlug === slug && comment.status === 'published'
    );
    
    console.log(`Found ${publishedComments.length} published comments for article: ${slug}`);

    // Sort by submission date (oldest first for chronological display)
    publishedComments.sort((a, b) => {
      return new Date(a.submittedAt).getTime() - new Date(b.submittedAt).getTime();
    });

    // Remove email from public response for privacy
    const publicComments = publishedComments.map(comment => ({
      id: comment.id,
      name: comment.name,
      comment: comment.comment,
      submittedAt: comment.submittedAt,
      adminReply: comment.adminReply || null
    }));

    return c.json({
      success: true,
      count: publicComments.length,
      comments: publicComments
    });

  } catch (error) {
    console.error("Error fetching published comments:", error);
    return c.json(
      { error: "Failed to fetch published comments", details: error.message },
      500
    );
  }
});

// ===================================
// JOB LISTINGS ENDPOINTS
// ===================================

// Create new job posting
app.post("/make-server-db37aaf0/job-listings", async (c) => {
  try {
    console.log("Received job posting creation request");
    const body = await c.req.json();
    console.log("Job posting body:", JSON.stringify(body));
    
    // Validate required fields
    const { job_title, department, location, experience, job_description, status } = body;
    
    if (!job_title || !department || !location || !experience || !job_description) {
      console.error("Job posting validation failed - missing required fields");
      return c.json(
        { error: "Required fields: job_title, department, location, experience, job_description" },
        400
      );
    }

    // Validate job_title length
    if (job_title.length < 3) {
      return c.json(
        { error: "Job title must be at least 3 characters" },
        400
      );
    }

    // Validate job_description length
    if (job_description.length < 50) {
      return c.json(
        { error: "Job description must be at least 50 characters" },
        400
      );
    }

    // Validate status
    if (status && status !== 'active' && status !== 'inactive') {
      return c.json(
        { error: "Status must be either 'active' or 'inactive'" },
        400
      );
    }

    // Generate unique job ID
    const jobId = `job_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
    console.log(`Generated job ID: ${jobId}`);
    
    // Create job listing object with metadata
    const jobListing = {
      id: jobId,
      job_title,
      department,
      location,
      experience,
      job_description,
      status: status || 'active',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    console.log(`Storing job listing in KV store with key: job_listing:${jobId}`);
    // Store in KV store with prefix for easy retrieval
    await kv.set(`job_listing:${jobId}`, jobListing);
    console.log(`Successfully stored job listing: ${jobId} - ${job_title}`);

    return c.json({
      success: true,
      jobId,
      job: jobListing,
      message: "Job posting created successfully"
    });

  } catch (error) {
    console.error("Error creating job posting:", error);
    return c.json(
      { error: "Failed to create job posting", details: error.message },
      500
    );
  }
});

// Get all job listings (for admin dashboard)
app.get("/make-server-db37aaf0/job-listings", async (c) => {
  try {
    console.log("Received GET request for all job listings");
    
    // Get all job listings using prefix
    const jobListings = await kv.getByPrefix("job_listing:");
    console.log(`Found ${jobListings.length} job listings in database`);

    // Sort by creation date (newest first)
    jobListings.sort((a, b) => {
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });

    return c.json({
      success: true,
      count: jobListings.length,
      jobs: jobListings
    });

  } catch (error) {
    console.error("Error fetching job listings:", error);
    return c.json(
      { error: "Failed to fetch job listings", details: error.message },
      500
    );
  }
});

// Get only active job listings (for Career page public view)
app.get("/make-server-db37aaf0/job-listings/active", async (c) => {
  try {
    console.log("Received GET request for active job listings");
    
    // Get all job listings using prefix
    const allJobListings = await kv.getByPrefix("job_listing:");
    
    // Filter only active listings
    const activeJobListings = allJobListings.filter(job => job.status === 'active');
    console.log(`Found ${activeJobListings.length} active job listings out of ${allJobListings.length} total`);

    // Sort by creation date (newest first)
    activeJobListings.sort((a, b) => {
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });

    return c.json({
      success: true,
      count: activeJobListings.length,
      jobs: activeJobListings
    });

  } catch (error) {
    console.error("Error fetching active job listings:", error);
    return c.json(
      { error: "Failed to fetch active job listings", details: error.message },
      500
    );
  }
});

// Get single job listing by ID
app.get("/make-server-db37aaf0/job-listings/:id", async (c) => {
  try {
    const id = c.req.param("id");
    console.log(`Fetching job listing: ${id}`);
    
    const jobListing = await kv.get(`job_listing:${id}`);

    if (!jobListing) {
      return c.json(
        { error: "Job listing not found" },
        404
      );
    }

    return c.json({
      success: true,
      job: jobListing
    });

  } catch (error) {
    console.error("Error fetching job listing:", error);
    return c.json(
      { error: "Failed to fetch job listing", details: error.message },
      500
    );
  }
});

// Update job listing (full update)
app.put("/make-server-db37aaf0/job-listings/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const body = await c.req.json();
    
    console.log(`Updating job listing ${id}`);

    // Get existing job listing
    const jobListing = await kv.get(`job_listing:${id}`);

    if (!jobListing) {
      return c.json(
        { error: "Job listing not found" },
        404
      );
    }

    // Validate if updating required fields
    if (body.job_title && body.job_title.length < 3) {
      return c.json(
        { error: "Job title must be at least 3 characters" },
        400
      );
    }

    if (body.job_description && body.job_description.length < 50) {
      return c.json(
        { error: "Job description must be at least 50 characters" },
        400
      );
    }

    if (body.status && body.status !== 'active' && body.status !== 'inactive') {
      return c.json(
        { error: "Status must be either 'active' or 'inactive'" },
        400
      );
    }

    // Update job listing with new data
    const updatedJobListing = {
      ...jobListing,
      job_title: body.job_title || jobListing.job_title,
      department: body.department || jobListing.department,
      location: body.location || jobListing.location,
      experience: body.experience || jobListing.experience,
      job_description: body.job_description || jobListing.job_description,
      status: body.status !== undefined ? body.status : jobListing.status,
      updated_at: new Date().toISOString()
    };

    // Save updated job listing
    await kv.set(`job_listing:${id}`, updatedJobListing);

    console.log(`Successfully updated job listing: ${id}`);

    return c.json({
      success: true,
      job: updatedJobListing,
      message: "Job listing updated successfully"
    });

  } catch (error) {
    console.error("Error updating job listing:", error);
    return c.json(
      { error: "Failed to update job listing", details: error.message },
      500
    );
  }
});

// Update job listing status only (for quick enable/disable)
app.put("/make-server-db37aaf0/job-listings/:id/status", async (c) => {
  try {
    const id = c.req.param("id");
    const body = await c.req.json();
    const { status } = body;
    
    console.log(`Updating job listing ${id} status to: ${status}`);

    if (!status || (status !== 'active' && status !== 'inactive')) {
      return c.json(
        { error: "Status must be either 'active' or 'inactive'" },
        400
      );
    }

    // Get existing job listing
    const jobListing = await kv.get(`job_listing:${id}`);

    if (!jobListing) {
      return c.json(
        { error: "Job listing not found" },
        404
      );
    }

    // Update only the status
    const updatedJobListing = {
      ...jobListing,
      status,
      updated_at: new Date().toISOString()
    };

    // Save updated job listing
    await kv.set(`job_listing:${id}`, updatedJobListing);

    console.log(`Successfully updated job listing ${id} status to ${status}`);

    return c.json({
      success: true,
      job: updatedJobListing,
      message: `Job listing ${status === 'active' ? 'activated' : 'deactivated'} successfully`
    });

  } catch (error) {
    console.error("Error updating job listing status:", error);
    return c.json(
      { error: "Failed to update job listing status", details: error.message },
      500
    );
  }
});

// Delete job listing
app.delete("/make-server-db37aaf0/job-listings/:id", async (c) => {
  try {
    const id = c.req.param("id");
    console.log(`Deleting job listing: ${id}`);

    // Check if job listing exists
    const jobListing = await kv.get(`job_listing:${id}`);

    if (!jobListing) {
      return c.json(
        { error: "Job listing not found" },
        404
      );
    }

    // Delete from KV store
    await kv.del(`job_listing:${id}`);

    console.log(`Successfully deleted job listing: ${id} - ${jobListing.job_title}`);

    return c.json({
      success: true,
      message: "Job listing deleted successfully"
    });

  } catch (error) {
    console.error("Error deleting job listing:", error);
    return c.json(
      { error: "Failed to delete job listing", details: error.message },
      500
    );
  }
});

Deno.serve(app.fetch);