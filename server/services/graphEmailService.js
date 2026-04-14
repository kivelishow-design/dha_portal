const axios = require('axios');
const { getAccessToken } = require('../config/graphAuth');
require('dotenv').config();

const GRAPH_API_BASE = 'https://graph.microsoft.com/v1.0';
const MAIL_FROM_EMAIL = process.env.MAIL_FROM_EMAIL || 'projectrecruitment@dha.go.ke';
const MAIL_FROM_NAME = process.env.MAIL_FROM_NAME || 'DHA Recruitment Portal';

const emailTemplates = {
  registration: (data) => ({
    subject: 'DHA Career Portal - Registration Received',
    body: {
      contentType: 'HTML',
      content: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <style>
            body { font-family: 'Segoe UI', Arial, sans-serif; margin: 0; padding: 0; }
            .container { max-width: 600px; margin: 0 auto; background: #ffffff; }
            .header { background: linear-gradient(135deg, #0d1b2a 0%, #1b3a5f 100%); padding: 30px; text-align: center; }
            .header h1 { color: #00AADF; margin: 0; font-size: 28px; }
            .header p { color: #ffffff; margin: 10px 0 0; font-size: 14px; }
            .content { padding: 30px; background: #f7fafc; }
            .success-box { background: #e6f7fd; border-left: 4px solid #00AADF; padding: 20px; margin: 20px 0; border-radius: 4px; }
            .footer { background: #0d1b2a; color: #94a3b8; padding: 20px; text-align: center; font-size: 12px; }
            .button { background: #00AADF; color: white; padding: 14px 28px; text-decoration: none; border-radius: 6px; display: inline-block; margin: 15px 0; }
            .warning { background: #fef3c7; border-left: 4px solid #f59e0b; padding: 15px; margin: 15px 0; border-radius: 4px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>DHA Career Portal</h1>
              <p>Digital Health Agency, Kenya</p>
            </div>
            <div class="content">
              <div class="success-box">
                <h2 style="margin-top: 0; color: #0d1b2a;">Registration Successful</h2>
              </div>
              <p>Dear <strong>${data.name}</strong>,</p>
              <p>Thank you for registering with the DHA Career Portal. Your account has been created successfully.</p>
              <p>You can now:</p>
              <ul>
                <li>Browse available positions</li>
                <li>Submit your job applications</li>
                <li>Track your application status</li>
              </ul>
              <p style="text-align: center;">
                <a href="${process.env.FRONTEND_URL || 'https://recruitment.dha.go.ke'}" class="button">Access Portal</a>
              </p>
              <div class="warning">
                <p style="margin: 0; color: #92400e;"><strong>Important:</strong> Keep your login credentials secure. DHA will never ask for your password via email or phone.</p>
              </div>
              <p style="color: #64748b; font-size: 13px;">If you did not create this account, please ignore this email.</p>
            </div>
            <div class="footer">
              <p>© 2025 Digital Health Agency, Kenya. All rights reserved.</p>
              <p>This is an automated message. Please do not reply.</p>
            </div>
          </div>
        </body>
        </html>
      `,
    },
  }),

  applicationSubmitted: (data) => ({
    subject: `Application Submitted - Reference: ${data.referenceNumber}`,
    body: {
      contentType: 'HTML',
      content: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <style>
            body { font-family: 'Segoe UI', Arial, sans-serif; margin: 0; padding: 0; }
            .container { max-width: 600px; margin: 0 auto; background: #ffffff; }
            .header { background: linear-gradient(135deg, #0d1b2a 0%, #1b3a5f 100%); padding: 30px; text-align: center; }
            .header h1 { color: #00AADF; margin: 0; font-size: 28px; }
            .header p { color: #ffffff; margin: 10px 0 0; font-size: 14px; }
            .content { padding: 30px; background: #f7fafc; }
            .success-box { background: #ecfdf5; border-left: 4px solid #10b981; padding: 20px; margin: 20px 0; border-radius: 4px; }
            .reference-box { background: #0d1b2a; color: #00AADF; padding: 20px; text-align: center; margin: 20px 0; border-radius: 8px; }
            .reference-box .ref-number { font-size: 24px; font-weight: bold; letter-spacing: 2px; }
            .details-table { width: 100%; border-collapse: collapse; margin: 20px 0; }
            .details-table td { padding: 12px; border-bottom: 1px solid #e2e8f0; }
            .details-table td:first-child { color: #64748b; width: 40%; }
            .details-table td:last-child { color: #0d1b2a; font-weight: 500; }
            .footer { background: #0d1b2a; color: #94a3b8; padding: 20px; text-align: center; font-size: 12px; }
            .button { background: #00AADF; color: white; padding: 14px 28px; text-decoration: none; border-radius: 6px; display: inline-block; margin: 15px 0; }
            .info-box { background: #fef3c7; border-left: 4px solid #f59e0b; padding: 15px; margin: 15px 0; border-radius: 4px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>DHA Career Portal</h1>
              <p>Digital Health Agency, Kenya</p>
            </div>
            <div class="content">
              <div class="success-box">
                <h2 style="margin-top: 0; color: #059669;">Application Successfully Submitted</h2>
                <p style="margin-bottom: 0; color: #64748b;">Your application has been received and is being processed.</p>
              </div>
              <p>Dear <strong>${data.name}</strong>,</p>
              <p>Thank you for applying for a position with the Digital Health Agency. We have received your application as follows:</p>
              <div class="reference-box">
                <p style="margin: 0 0 10px; color: #94a3b8; font-size: 12px;">YOUR REFERENCE NUMBER</p>
                <p class="ref-number">${data.referenceNumber}</p>
              </div>
              <table class="details-table">
                <tr>
                  <td>Position</td>
                  <td>${data.jobTitle}</td>
                </tr>
                <tr>
                  <td>Reference</td>
                  <td>${data.jobRef}</td>
                </tr>
                <tr>
                  <td>Submitted</td>
                  <td>${data.submittedAt}</td>
                </tr>
                <tr>
                  <td>Status</td>
                  <td>Pending Review</td>
                </tr>
              </table>
              <div class="info-box">
                <p style="margin: 0; color: #92400e;"><strong>Important Reminders:</strong></p>
                <ul style="margin: 10px 0 0; padding-left: 20px; color: #92400e;">
                  <li>Save your reference number for future correspondence</li>
                  <li>Only shortlisted candidates will be contacted</li>
                  <li>Applications are free of charge - no fees required</li>
                </ul>
              </div>
              <p style="text-align: center;">
                <a href="${process.env.FRONTEND_URL || 'https://recruitment.dha.go.ke'}" class="button">Track Your Application</a>
              </p>
            </div>
            <div class="footer">
              <p>© 2025 Digital Health Agency, Kenya. All rights reserved.</p>
              <p>This is an automated message. Please do not reply.</p>
            </div>
          </div>
        </body>
        </html>
      `,
    },
  }),

  passwordReset: (data) => ({
    subject: 'DHA Career Portal - Password Reset Instructions',
    body: {
      contentType: 'HTML',
      content: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <style>
            body { font-family: 'Segoe UI', Arial, sans-serif; margin: 0; padding: 0; }
            .container { max-width: 600px; margin: 0 auto; background: #ffffff; }
            .header { background: linear-gradient(135deg, #0d1b2a 0%, #1b3a5f 100%); padding: 30px; text-align: center; }
            .header h1 { color: #00AADF; margin: 0; font-size: 28px; }
            .header p { color: #ffffff; margin: 10px 0 0; font-size: 14px; }
            .content { padding: 30px; background: #f7fafc; }
            .temp-password { background: #fff; border: 2px dashed #00AADF; padding: 25px; text-align: center; margin: 25px 0; border-radius: 8px; }
            .temp-password .password { font-size: 28px; font-weight: bold; color: #0d1b2a; letter-spacing: 3px; font-family: monospace; }
            .warning { background: #fef3c7; border-left: 4px solid #f59e0b; padding: 15px; margin: 20px 0; border-radius: 4px; }
            .footer { background: #0d1b2a; color: #94a3b8; padding: 20px; text-align: center; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>DHA Career Portal</h1>
              <p>Digital Health Agency, Kenya</p>
            </div>
            <div class="content">
              <h2 style="margin-top: 0; color: #0d1b2a;">Password Reset Request</h2>
              <p>Dear ${data.name},</p>
              <p>We received a request to reset your password. Please use the temporary password below to sign in:</p>
              <div class="temp-password">
                <p class="password">${data.tempPassword}</p>
              </div>
              <div class="warning">
                <p style="margin: 0; color: #92400e;"><strong>Important Security Information:</strong></p>
                <ul style="margin: 10px 0 0; padding-left: 20px; color: #92400e;">
                  <li>This temporary password expires in <strong>30 minutes</strong></li>
                  <li>You must change your password upon login</li>
                  <li>New password must be 8+ characters with uppercase, lowercase, and numbers</li>
                  <li>Never share your password with anyone</li>
                </ul>
              </div>
              <p style="color: #64748b; font-size: 13px;">If you did not request this password reset, your account is secure. No action is needed.</p>
            </div>
            <div class="footer">
              <p>© 2025 Digital Health Agency, Kenya. All rights reserved.</p>
              <p>This is an automated message. Please do not reply.</p>
            </div>
          </div>
        </body>
        </html>
      `,
    },
  }),
};

async function sendGraphEmail(to, templateName, templateData) {
  if (!to || typeof to !== 'string') {
    throw new Error('Invalid recipient email address');
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(to)) {
    throw new Error('Invalid email format');
  }

  const template = emailTemplates[templateName];
  if (!template) {
    throw new Error(`Email template '${templateName}' not found`);
  }

  const emailContent = template(templateData);

  const isGraphConfigured = 
    process.env.GRAPH_CLIENT_ID && 
    process.env.GRAPH_TENANT_ID && 
    process.env.GRAPH_CLIENT_SECRET &&
    !process.env.GRAPH_CLIENT_ID.includes('xxxx') &&
    !process.env.GRAPH_TENANT_ID.includes('xxxx');

  if (!isGraphConfigured) {
    console.log('=== EMAIL WOULD BE SENT (Graph not configured) ===');
    console.log('To:', to);
    console.log('Subject:', emailContent.subject);
    console.log('Body preview:', emailContent.body.content.substring(0, 200) + '...');
    console.log('================================================');
    return { success: true, status: 'simulated', reason: 'Graph API not configured' };
  }

  try {
    const accessToken = await getAccessToken();

    const endpoint = `${GRAPH_API_BASE}/users/${MAIL_FROM_EMAIL}/sendMail`;

    const emailPayload = {
      message: {
        subject: emailContent.subject,
        body: emailContent.body,
        toRecipients: [
          {
            emailAddress: {
              address: to,
            },
          },
        ],
        from: {
          emailAddress: {
            address: MAIL_FROM_EMAIL,
            name: MAIL_FROM_NAME,
          },
        },
        saveToSentItems: true,
      },
    };

    const response = await axios.post(endpoint, emailPayload, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      timeout: 30000,
    });

    console.log(`Graph email sent successfully to ${to}`);
    return { success: true, statusCode: response.status };
  } catch (error) {
    console.error('Graph API error:', error.response?.data || error.message);
    throw error;
  }
}

async function sendGraphEmailWithRetry(to, templateName, templateData, maxRetries = 3) {
  let lastError;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await sendGraphEmail(to, templateName, templateData);
    } catch (error) {
      lastError = error;
      console.log(`Email attempt ${attempt}/${maxRetries} failed:`, error.message);

      if (attempt < maxRetries) {
        const delay = Math.pow(2, attempt) * 1000;
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }
  }

  if (lastError) {
    throw lastError;
  }
  throw new Error('Email sending failed after retries');
}

module.exports = {
  sendGraphEmail,
  sendGraphEmailWithRetry,
  emailTemplates,
};
