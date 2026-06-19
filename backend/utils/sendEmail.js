const nodemailer = require('nodemailer');

// Create reusable transporter
const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: parseInt(process.env.EMAIL_PORT),
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
};

// Generate 6-digit verification code
const generateVerificationCode = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// Send verification email
const sendVerificationEmail = async (email, name, code) => {
  try {
    const transporter = createTransporter();
    const codeDigits = code.split('');
    const currentYear = new Date().getFullYear();

    const mailOptions = {
      from: process.env.EMAIL_FROM,
      to: email,
      subject: '🔐 Your LHR Sehat Verification Code',
      html: `
        <!DOCTYPE html>
        <html lang="en">
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Email Verification - LHR Sehat</title>
        </head>
        <body style="margin: 0; padding: 0; background-color: #f0faf6; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; -webkit-font-smoothing: antialiased;">
          
          <!-- Outer wrapper -->
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color: #f0faf6; padding: 32px 16px;">
            <tr>
              <td align="center">
                
                <!-- Main card -->
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width: 460px; background-color: #ffffff; border-radius: 24px; overflow: hidden; box-shadow: 0 20px 60px rgba(16, 185, 129, 0.1), 0 2px 6px rgba(0,0,0,0.04);">
                  
                  <!-- Green Header Banner -->
                  <tr>
                    <td style="background: linear-gradient(135deg, #10B981 0%, #34D399 40%, #6EE7B7 80%, #34D399 100%); padding: 40px 40px 36px 40px; text-align: center;">
                      
                      <!-- Logo Circle -->
                      <table role="presentation" cellpadding="0" cellspacing="0" style="margin: 0 auto;">
                        <tr>
                          <td align="center">
                            <div style="width: 70px; height: 70px; background-color: rgba(255,255,255,0.95); border-radius: 50%; display: inline-block; text-align: center; line-height: 70px; font-size: 34px; box-shadow: 0 8px 24px rgba(0,0,0,0.1);">
                              🏥
                            </div>
                          </td>
                        </tr>
                      </table>
                      
                      <!-- Brand Name -->
                      <h1 style="margin: 16px 0 0 0; font-size: 26px; font-weight: 800; color: #ffffff; letter-spacing: -0.3px; text-shadow: 0 1px 3px rgba(0,0,0,0.1);">
                        LHR Sehat
                      </h1>
                      <p style="margin: 6px 0 0 0; font-size: 13px; color: rgba(255,255,255,0.85); font-weight: 500; letter-spacing: 0.8px;">
                        Your Health, Our Priority
                      </p>
                    </td>
                  </tr>

                  <!-- Email Verification Label -->
                  <tr>
                    <td align="center" style="padding: 0;">
                      <table role="presentation" cellpadding="0" cellspacing="0" style="margin: -18px auto 0 auto;">
                        <tr>
                          <td align="center">
                            <div style="display: inline-block; background-color: #ffffff; border: 2px solid #E5F7EF; border-radius: 50px; padding: 10px 28px; box-shadow: 0 4px 12px rgba(16, 185, 129, 0.12);">
                              <span style="font-size: 13px; font-weight: 700; color: #10B981; letter-spacing: 0.5px;">
                                ✉️ &nbsp;EMAIL VERIFICATION
                              </span>
                            </div>
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>

                  <!-- Greeting -->
                  <tr>
                    <td align="center" style="padding: 28px 40px 0 40px;">
                      <h2 style="margin: 0; font-size: 22px; font-weight: 700; color: #1F2937;">
                        Hello ${name}! 👋
                      </h2>
                    </td>
                  </tr>

                  <!-- Message -->
                  <tr>
                    <td align="center" style="padding: 10px 40px 0 40px;">
                      <p style="margin: 0; font-size: 15px; color: #6B7280; line-height: 24px;">
                        Thank you for joining <strong style="color: #10B981;">LHR Sehat</strong>! Please use the code below to verify your email address.
                      </p>
                    </td>
                  </tr>

                  <!-- Code Section -->
                  <tr>
                    <td align="center" style="padding: 28px 30px 0 30px;">
                      
                      <!-- Code label -->
                      <p style="margin: 0 0 14px 0; font-size: 11px; font-weight: 700; color: #9CA3AF; letter-spacing: 2.5px; text-transform: uppercase;">
                        YOUR VERIFICATION CODE
                      </p>
                      
                      <!-- Code Container -->
                      <table role="presentation" cellpadding="0" cellspacing="0" style="margin: 0 auto; background: linear-gradient(135deg, #ECFDF5 0%, #D1FAE5 100%); border: 2px solid #A7F3D0; border-radius: 18px; padding: 20px 24px;">
                        <tr>
                          ${codeDigits.map((digit, index) => `
                            <td style="padding: 0 ${index < 5 ? '5' : '0'}px 0 ${index > 0 ? '5' : '0'}px;">
                              <div style="width: 44px; height: 54px; background-color: #ffffff; border: 2px solid #10B981; border-radius: 12px; text-align: center; line-height: 54px; font-size: 26px; font-weight: 800; color: #059669; font-family: 'SF Mono', 'Fira Code', 'Courier New', monospace; box-shadow: 0 2px 8px rgba(16, 185, 129, 0.15);">
                                ${digit}
                              </div>
                            </td>
                          `).join('')}
                        </tr>
                      </table>

                    </td>
                  </tr>

                  <!-- Expiry Timer -->
                  <tr>
                    <td align="center" style="padding: 20px 40px 0 40px;">
                      <table role="presentation" cellpadding="0" cellspacing="0" style="margin: 0 auto;">
                        <tr>
                          <td style="background-color: #FFF7ED; border: 1px solid #FED7AA; border-radius: 50px; padding: 10px 22px;">
                            <span style="font-size: 13px; color: #C2410C; font-weight: 600;">
                              ⏳ Code expires in <strong style="color: #9A3412;">10 minutes</strong>
                            </span>
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>

                  <!-- Divider -->
                  <tr>
                    <td style="padding: 28px 40px 0 40px;">
                      <div style="height: 1px; background: linear-gradient(90deg, transparent, #E5E7EB, transparent); width: 100%;"></div>
                    </td>
                  </tr>

                  <!-- Security Section -->
                  <tr>
                    <td style="padding: 24px 32px 0 32px;">
                      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color: #F9FAFB; border-radius: 16px; border: 1px solid #F3F4F6;">
                        <tr>
                          <td style="padding: 20px;">
                            
                            <!-- Security header -->
                            <table role="presentation" cellpadding="0" cellspacing="0" width="100%">
                              <tr>
                                <td>
                                  <div style="display: inline-block; background-color: #FEF3C7; border-radius: 8px; padding: 4px 8px; margin-bottom: 12px;">
                                    <span style="font-size: 12px; font-weight: 700; color: #92400E;">🔒 SECURITY NOTICE</span>
                                  </div>
                                </td>
                              </tr>
                            </table>

                            <!-- Security items -->
                            <table role="presentation" cellpadding="0" cellspacing="0" width="100%">
                              <tr>
                                <td style="padding: 6px 0;">
                                  <table role="presentation" cellpadding="0" cellspacing="0">
                                    <tr>
                                      <td style="width: 28px; height: 28px; background-color: #ECFDF5; border-radius: 8px; text-align: center; line-height: 28px; vertical-align: middle;">
                                        <span style="font-size: 12px;">🚫</span>
                                      </td>
                                      <td style="padding-left: 10px; font-size: 13px; color: #4B5563; line-height: 18px; vertical-align: middle;">
                                        Never share this code with anyone
                                      </td>
                                    </tr>
                                  </table>
                                </td>
                              </tr>
                              <tr>
                                <td style="padding: 6px 0;">
                                  <table role="presentation" cellpadding="0" cellspacing="0">
                                    <tr>
                                      <td style="width: 28px; height: 28px; background-color: #ECFDF5; border-radius: 8px; text-align: center; line-height: 28px; vertical-align: middle;">
                                        <span style="font-size: 12px;">👤</span>
                                      </td>
                                      <td style="padding-left: 10px; font-size: 13px; color: #4B5563; line-height: 18px; vertical-align: middle;">
                                        LHR Sehat will never ask for your code
                                      </td>
                                    </tr>
                                  </table>
                                </td>
                              </tr>
                              <tr>
                                <td style="padding: 6px 0;">
                                  <table role="presentation" cellpadding="0" cellspacing="0">
                                    <tr>
                                      <td style="width: 28px; height: 28px; background-color: #ECFDF5; border-radius: 8px; text-align: center; line-height: 28px; vertical-align: middle;">
                                        <span style="font-size: 12px;">📧</span>
                                      </td>
                                      <td style="padding-left: 10px; font-size: 13px; color: #4B5563; line-height: 18px; vertical-align: middle;">
                                        Didn't sign up? Safely ignore this email
                                      </td>
                                    </tr>
                                  </table>
                                </td>
                              </tr>
                            </table>

                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>

                  <!-- Spacer -->
                  <tr>
                    <td style="height: 28px;"></td>
                  </tr>

                  <!-- Footer Divider -->
                  <tr>
                    <td style="padding: 0 40px;">
                      <div style="height: 1px; background: linear-gradient(90deg, transparent, #E5E7EB, transparent); width: 100%;"></div>
                    </td>
                  </tr>

                  <!-- Footer -->
                  <tr>
                    <td align="center" style="padding: 24px 40px 8px 40px;">
                      <!-- Small logo -->
                      <div style="width: 36px; height: 36px; background: linear-gradient(135deg, #10B981, #34D399); border-radius: 10px; display: inline-block; text-align: center; line-height: 36px; font-size: 18px;">
                        🏥
                      </div>
                      <p style="margin: 10px 0 0 0; font-size: 14px; font-weight: 700; color: #1F2937;">
                        LHR Sehat
                      </p>
                      <p style="margin: 2px 0 0 0; font-size: 11px; color: #9CA3AF; letter-spacing: 0.3px;">
                        Lahore's Health Ecosystem
                      </p>
                    </td>
                  </tr>

                  <!-- Links -->
                  <tr>
                    <td align="center" style="padding: 16px 40px 0 40px;">
                      <table role="presentation" cellpadding="0" cellspacing="0">
                        <tr>
                          <td style="padding: 0 8px;">
                            <a href="#" style="font-size: 12px; color: #10B981; text-decoration: none; font-weight: 600;">Help Center</a>
                          </td>
                          <td style="color: #D1D5DB; font-size: 12px;">|</td>
                          <td style="padding: 0 8px;">
                            <a href="#" style="font-size: 12px; color: #10B981; text-decoration: none; font-weight: 600;">Privacy Policy</a>
                          </td>
                          <td style="color: #D1D5DB; font-size: 12px;">|</td>
                          <td style="padding: 0 8px;">
                            <a href="#" style="font-size: 12px; color: #10B981; text-decoration: none; font-weight: 600;">Contact Us</a>
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>

                  <!-- Copyright -->
                  <tr>
                    <td align="center" style="padding: 16px 40px 6px 40px;">
                      <p style="margin: 0; font-size: 11px; color: #C4C4C4; line-height: 18px;">
                        © ${currentYear} LHR Sehat. All rights reserved.
                      </p>
                    </td>
                  </tr>

                  <!-- Sent to -->
                  <tr>
                    <td align="center" style="padding: 0 40px 28px 40px;">
                      <p style="margin: 0; font-size: 10px; color: #D1D5DB; line-height: 16px;">
                        This is an automated message • Sent to
                        <span style="color: #9CA3AF;">${email}</span>
                      </p>
                    </td>
                  </tr>

                  <!-- Bottom green accent -->
                  <tr>
                    <td style="height: 4px; background: linear-gradient(90deg, #10B981, #34D399, #6EE7B7, #34D399, #10B981);"></td>
                  </tr>

                </table>
                <!-- End main card -->

              </td>
            </tr>
          </table>
          <!-- End outer wrapper -->

        </body>
        </html>
      `,

      // Plain text fallback
      text: `
LHR Sehat - Email Verification

Hello ${name}!

Thank you for joining LHR Sehat! Your verification code is:

  ${codeDigits.join('  ')}

This code will expire in 10 minutes.

Security Notice:
- Never share this code with anyone
- LHR Sehat will never ask for your code
- If you didn't request this, ignore this email

© ${currentYear} LHR Sehat - Lahore's Health Ecosystem
      `,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Verification email sent:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Email sending error:', error.message);
    return { success: false, error: error.message };
  }
};

module.exports = {
  generateVerificationCode,
  sendVerificationEmail,
};