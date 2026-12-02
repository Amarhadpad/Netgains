// Contact form submission endpoint
app.post("/make-server-db37aaf0/contact-submissions", async (c) => {
  try {
    console.log("=== Contact Form Submission Started ===");
    const body = await c.req.json();
    
    // Validate required fields (Name, Business Email, Message are mandatory)
    const { name, email, phone, company, serviceOfInterest, message } = body;
    
    if (!name || !email || !message) {
      console.error("Validation failed: Missing required fields");
      return c.json(
        { error: "Name, Business Email, and Message are required" },
        400
      );
    }

    // Generate unique submission ID
    const submissionId = `contact_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
    console.log(`Generated submission ID: ${submissionId}`);
    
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
    console.log(`Storing submission in database with key: contact_submission:${submissionId}`);
    await kv.set(`contact_submission:${submissionId}`, submission);
    console.log(`✓ Successfully stored submission in database`);

    console.log(`Contact submission received: ${submissionId} from ${name} (${email})`);

    // Send emails via SMTP using email service
    try {
      await sendContactFormEmails(submission);
    } catch (emailError) {
      // Log email error but don't fail the entire submission
      console.error("=== Email Sending Failed ===");
      console.error("Email error type:", emailError.name);
      console.error("Email error message:", emailError.message);
      console.error("Email error stack:", emailError.stack);
      
      // Provide more specific error information
      if (emailError.code === 'ETIMEDOUT') {
        console.error("⚠ SMTP connection timeout - Check network connectivity and firewall rules");
      } else if (emailError.code === 'ECONNREFUSED') {
        console.error("⚠ SMTP connection refused - Check host and port configuration");
      } else if (emailError.code === 'EAUTH') {
        console.error("⚠ SMTP authentication failed - Check username and password");
      } else if (emailError.message && emailError.message.includes('Missing SMTP configuration')) {
        console.error("⚠ SMTP environment variables not configured - Please set SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS");
      }
      
      console.log("⚠ Form submission was saved successfully, but email notification failed");
      // Still return success since the submission was saved
    }

    console.log("=== Contact Form Submission Completed Successfully ===");
    return c.json({
      success: true,
      submissionId,
      message: "Thank you! Your enquiry has been submitted successfully."
    });

  } catch (error) {
    console.error("=== Contact Form Submission Failed ===");
    console.error("Error type:", error.name);
    console.error("Error message:", error.message);
    console.error("Error stack:", error.stack);
    return c.json(
      { error: "Something went wrong. Please try again later.", details: error.message },
      500
    );
  }
});
