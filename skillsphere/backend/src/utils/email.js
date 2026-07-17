const nodemailer = require('nodemailer');
const logger = require('./logger');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  secure: process.env.SMTP_PORT === '465',
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

const sendEmail = async ({ to, subject, html, text }) => {
  try {
    const mailOptions = {
      from: `"${process.env.FROM_NAME}" <${process.env.FROM_EMAIL}>`,
      to,
      subject,
      html,
      text,
    };
    const info = await transporter.sendMail(mailOptions);
    logger.info(`Email sent: ${info.messageId}`);
    return info;
  } catch (error) {
    logger.error(`Email error: ${error.message}`);
    throw error;
  }
};

const emailTemplates = {
  verification: (name, link) => ({
    subject: 'Verify Your SkillSphere Account',
    html: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;background:#f9f9f9;padding:20px;border-radius:10px">
        <div style="background:linear-gradient(135deg,#6366f1,#8b5cf6);padding:30px;border-radius:10px 10px 0 0;text-align:center">
          <h1 style="color:white;margin:0;font-size:28px">SkillSphere</h1>
          <p style="color:#e0e7ff;margin:5px 0 0">Intelligent Hyperlocal Freelance Ecosystem</p>
        </div>
        <div style="background:white;padding:30px;border-radius:0 0 10px 10px">
          <h2 style="color:#1f2937">Welcome, ${name}!</h2>
          <p style="color:#6b7280">Please verify your email address to complete your registration.</p>
          <div style="text-align:center;margin:30px 0">
            <a href="${link}" style="background:linear-gradient(135deg,#6366f1,#8b5cf6);color:white;padding:14px 32px;border-radius:8px;text-decoration:none;font-weight:600;display:inline-block">
              Verify Email Address
            </a>
          </div>
          <p style="color:#9ca3af;font-size:14px">This link expires in 24 hours. If you didn't create an account, ignore this email.</p>
        </div>
      </div>
    `,
  }),

  passwordReset: (name, link) => ({
    subject: 'Reset Your SkillSphere Password',
    html: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;background:#f9f9f9;padding:20px;border-radius:10px">
        <div style="background:linear-gradient(135deg,#6366f1,#8b5cf6);padding:30px;border-radius:10px 10px 0 0;text-align:center">
          <h1 style="color:white;margin:0;font-size:28px">SkillSphere</h1>
        </div>
        <div style="background:white;padding:30px;border-radius:0 0 10px 10px">
          <h2 style="color:#1f2937">Hi ${name},</h2>
          <p style="color:#6b7280">We received a request to reset your password. Click below to create a new password.</p>
          <div style="text-align:center;margin:30px 0">
            <a href="${link}" style="background:linear-gradient(135deg,#ef4444,#dc2626);color:white;padding:14px 32px;border-radius:8px;text-decoration:none;font-weight:600;display:inline-block">
              Reset Password
            </a>
          </div>
          <p style="color:#9ca3af;font-size:14px">This link expires in 1 hour. If you didn't request this, ignore this email.</p>
        </div>
      </div>
    `,
  }),

  proposalAccepted: (name, gigTitle) => ({
    subject: 'Your Proposal Was Accepted! 🎉',
    html: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:20px">
        <div style="background:linear-gradient(135deg,#10b981,#059669);padding:30px;border-radius:10px;text-align:center">
          <h1 style="color:white;margin:0">Congratulations ${name}!</h1>
          <p style="color:#d1fae5">Your proposal for "${gigTitle}" has been accepted!</p>
        </div>
        <div style="padding:20px;background:white">
          <p>Log in to your dashboard to start working on the project.</p>
          <a href="${process.env.CLIENT_URL}/dashboard" style="background:#10b981;color:white;padding:12px 24px;border-radius:6px;text-decoration:none;display:inline-block;margin-top:10px">Go to Dashboard</a>
        </div>
      </div>
    `,
  }),
};

module.exports = { sendEmail, emailTemplates };
