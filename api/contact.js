const MY_EMAIL = process.env.MY_EMAIL;
const N8N_WEBHOOK_URL = process.env.N8N_WEBHOOK_URL;
const RESEND_API_KEY = process.env.RESEND_API_KEY;
const RESEND_FROM_EMAIL = process.env.RESEND_FROM_EMAIL;

const escapeHTML = (value) =>
  value.replace(/[&<>"']/g, (char) => {
    const entities = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    };

    return entities[char];
  });

export default async function handler(req, res) {
  // Only allow POST requests
  if (req.method !== 'POST') {
    return res.status(405).json({
      success: false,
      message: 'Method not allowed.',
    });
  }

  try {
    const { name, email, message } = req.body || {};

    // Validate required fields
    if (
      typeof name !== 'string' ||
      typeof email !== 'string' ||
      typeof message !== 'string'
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid form data.',
      });
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanMessage = message.trim();

    if (
      !cleanName ||
      !cleanEmail ||
      !cleanMessage ||
      cleanName.length > 100 ||
      cleanEmail.length > 254 ||
      cleanMessage.length > 5000 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please provide valid contact information.',
      });
    }

    // Check required environment variables
    if (!RESEND_API_KEY || !RESEND_FROM_EMAIL || !MY_EMAIL) {
      console.error('Resend environment variables are missing.');

      return res.status(500).json({
        success: false,
        message: 'Email service is not configured.',
      });
    }

    // Escape HTML before sending emails
    const safeName = escapeHTML(cleanName);
    const safeEmail = escapeHTML(cleanEmail);
    const safeMessage = escapeHTML(cleanMessage).replace(/\n/g, '<br>');

    let emailProvider = 'resend';

    // ==========================================
    // STEP 1: TRY N8N FIRST
    // ==========================================

    if (N8N_WEBHOOK_URL) {
      try {
        console.log('Trying n8n email service...');

        const controller = new AbortController();

        const timeout = setTimeout(() => {
          controller.abort();
        }, 8000);

        try {
          const n8nResponse = await fetch(N8N_WEBHOOK_URL, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              name: cleanName,
              email: cleanEmail,
              message: cleanMessage,
            }),
            signal: controller.signal,
          });

          const n8nResult = await n8nResponse.json().catch(() => null);

          if (n8nResponse.ok && n8nResult?.success === true) {
            emailProvider = 'n8n';

            console.log('Email successfully sent through n8n.');
          } else {
            console.error(
              'n8n failed:',
              n8nResult?.message || n8nResponse.status
            );
          }
        } finally {
          clearTimeout(timeout);
        }
      } catch (n8nError) {
        console.error(
          'n8n unavailable. Switching to Resend:',
          n8nError.message
        );
      }
    }

    // ==========================================
    // STEP 2: USE RESEND IF N8N DID NOT SUCCEED
    // ==========================================

    if (emailProvider === 'resend') {
      console.log('Sending contact notification through Resend...');

      const resendResponse = await fetch(
        'https://api.resend.com/emails',
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${RESEND_API_KEY}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: RESEND_FROM_EMAIL,
            to: [MY_EMAIL],
            reply_to: cleanEmail,
            subject: `Portfolio Contact: ${cleanName}`,
            html: `
              <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #111;">
                <h2>New Portfolio Message</h2>
                <p><strong>Name:</strong> ${safeName}</p>
                <p><strong>Email:</strong> ${safeEmail}</p>
                <p><strong>Message:</strong></p>
                <p>${safeMessage}</p>
              </div>
            `,
          }),
        }
      );

      const resendResult = await resendResponse.json().catch(() => null);

      if (!resendResponse.ok) {
        console.error('Resend failed:', resendResponse.status, resendResult);

        return res.status(502).json({
          success: false,
          message:
            resendResult?.message ||
            'Unable to send your message. Please try again later.',
        });
      }

      console.log('Email successfully sent through Resend.');

      // Optional confirmation auto-reply when using a verified custom domain
      if (!RESEND_FROM_EMAIL.toLowerCase().includes('onboarding@resend.dev')) {
        await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${RESEND_API_KEY}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: RESEND_FROM_EMAIL,
            to: [cleanEmail],
            subject: 'Thank You for Contacting Me!',
            html: `
              <div style="font-family: Arial, sans-serif; line-height: 1.6;">
                <h2>Hello ${safeName},</h2>
                <p>Thank you for contacting me through my portfolio.</p>
                <p>Your message has been successfully received.</p>
                <p>I will review your enquiry and get back to you soon.</p>
                <br />
                <p>Best Regards,</p>
                <h3>Madhu Kuruva</h3>
                <p>Full Stack Web Developer</p>
              </div>
            `,
          }),
        }).catch((replyErr) => {
          console.warn('Auto-reply skipped:', replyErr.message);
        });
      }
    }

    // ==========================================
    // STEP 3: SUCCESS RESPONSE
    // ==========================================

    return res.status(200).json({
      success: true,
      message: 'Your message has been submitted successfully.',
      provider: emailProvider,
    });

  } catch (error) {
    console.error('Contact API error:', error);

    return res.status(500).json({
      success: false,
      message: 'Something went wrong. Please try again later.',
    });
  }
}