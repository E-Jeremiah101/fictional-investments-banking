import dotenv from "dotenv";
dotenv.config();

export async function sendEmail({ to, subject, text, html }) {
  const response = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      accept: "application/json",
      "api-key": process.env.BREVO_API_KEY,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      sender: {
        name: "PrimeStone Capital",
        email: process.env.BREVO_SENDER_EMAIL,
      },
      to: [{ email: to }],
      subject,
      textContent: text,
      htmlContent: html,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Brevo API error: ${errorText}`);
  }

  const result = await response.json();
  console.log("Email sent via Brevo to:", to);
  return result;
}


export async function sendWelcomeEmail({ to, firstName }) {
  const safeName = firstName?.trim() || "there";
  const appUrl = process.env.APP_URL || "https://primestonecapital.com";
  const supportEmail =
    process.env.SUPPORT_EMAIL || "support@primestonecapital.com";
  const year = new Date().getFullYear();

  const text = `Hi ${safeName},

Welcome to PrimeStone Capital, your account is ready.

PrimeStone Capital is built to give you a simpler, safer way to manage, grow and secure your money. So stay in control of your finances.

Here's what you can do next:
1. Log in to your dashboard: ${appUrl}/login
2. Review your account details and preferences
3. Explore the tools available to you

If you didn't create this account, contact us immediately at ${supportEmail}.

— The PrimeStone Capital Team`;

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="x-apple-disable-message-reformatting" />
  <meta name="color-scheme" content="light only" />
  <title>Welcome to PrimeStone Capital</title>
</head>
<body style="margin:0; padding:0; background-color:#eef1f6; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; -webkit-font-smoothing:antialiased;">

  <div style="display:none; max-height:0; overflow:hidden; opacity:0; mso-hide:all;">
    Your PrimeStone Capital account is ready, here's what that means for you.
  </div>

  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#eef1f6; padding:32px 16px;">
    <tr>
      <td align="center">

        <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px; width:100%; background-color:#ffffff; border-radius:12px; overflow:hidden; box-shadow:0 4px 16px rgba(11,61,145,0.08);">

          <!-- Brand header -->
          <tr>
            <td style="background: linear-gradient(135deg, #0b3d91 0%, #1450b8 100%); background-color:#0b3d91; padding:36px 32px; text-align:center;">
              <div style="display:inline-block; width:48px; height:48px; line-height:48px; border-radius:12px; background-color:rgba(255,255,255,0.15); color:#ffffff; font-size:22px; font-weight:bold; margin-bottom:12px;">P</div>
              <h1 style="margin:0; color:#ffffff; font-size:20px; font-weight:600; letter-spacing:0.3px;">PrimeStone Capital</h1>
              <p style="margin:6px 0 0; color:#c9d8f5; font-size:13px;">Secure banking, made simple</p>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:40px 32px 8px;">
              <h2 style="margin:0 0 12px; color:#0b1f3a; font-size:24px; font-weight:700; line-height:1.3;">
                Welcome aboard, ${safeName} 
              </h2>
              <p style="margin:0 0 20px; color:#4a5568; font-size:15px; line-height:1.7;">
                Your account has been created successfully. We're glad to have you with us.
              </p>

              <!-- Why this platform matters -->
              <p style="margin:0 0 12px; color:#4a5568; font-size:15px; line-height:1.7;">
                PrimeStone Capital is built to give you a simpler, safer way to manage, grow and secure your money. So stay in control of your finances.
              </p>
              <p style="margin:0 0 28px; color:#4a5568; font-size:15px; line-height:1.7;">
                We handle the security and the complexity behind the scenes, so you can focus on what matters, your goals.
              </p>

              <!-- Steps -->
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 28px;">
                <tr>
                  <td style="padding:14px 0; border-bottom:1px solid #eef1f6;">
                   
                    <span style="color:#2d3748; font-size:15px;">Log in to your dashboard</span>
                  </td>
                </tr>
                <tr>
                  <td style="padding:14px 0; border-bottom:1px solid #eef1f6;">
                   
                    <span style="color:#2d3748; font-size:15px;">Review your account details and preferences</span>
                  </td>
                </tr>
                <tr>
                  <td style="padding:14px 0;">
                   
                    <span style="color:#2d3748; font-size:15px;">Explore the tools available to you</span>
                  </td>
                </tr>
              </table>

              <!-- CTA -->
              <table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 auto 32px;">
                <tr>
                  <td style="border-radius:8px; background-color:#0b3d91; box-shadow:0 4px 12px rgba(11,61,145,0.25);">
                    <a href="${appUrl}/login" target="_blank"
                       style="display:inline-block; padding:15px 40px; color:#ffffff; font-size:15px; font-weight:600; text-decoration:none; border-radius:8px; letter-spacing:0.2px;">
                      Go to your dashboard →
                    </a>
                  </td>
                </tr>
              </table>

              <!-- Security note -->
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 8px; background-color:#fef2f2; border-left:4px solid #dc2626; border-radius:0 6px 6px 0;">
                <tr>
                  <td style="padding:16px 18px;">
                    <p style="margin:0; color:#991b1b; font-size:14px; line-height:1.6;">
                      <strong>Didn't create this account?</strong><br />
                      Contact us immediately at
                      <a href="mailto:${supportEmail}" style="color:#991b1b; font-weight:600; text-decoration:underline;">${supportEmail}</a>
                      so we can secure your information.
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding:24px 32px 32px; text-align:center;">
              <p style="margin:0 0 8px; color:#8a94a6; font-size:12px; line-height:1.6;">
                © ${year} PrimeStone Capital. All rights reserved.
              </p>
              <p style="margin:0; color:#a0aec0; font-size:11px; line-height:1.6;">
                This is an automated message, please do not reply directly to this email.
              </p>
            </td>
          </tr>

        </table>

        <p style="margin:16px 0 0; color:#a0aec0; font-size:11px; text-align:center;">
          You're receiving this because you created a PrimeStone Capital account.
        </p>

      </td>
    </tr>
  </table>
</body>
</html>`;

  return sendEmail({
    to,
    subject: "Welcome to PrimeStone Capital",
    text,
    html,
  });
}

export async function sendPasswordResetEmail({ to, firstName, resetUrl }) {
  const safeName = firstName?.trim() || "there";

  return sendEmail({
    to,
    subject: "Reset your PrimeStone Capital password",
    text: `Hi ${safeName},

We received a request to reset your PrimeStone Capital password.

Reset it here (link expires in 30 minutes):
${resetUrl}

If you didn't request this, you can safely ignore this email — your password won't change.

— The PrimeStone Capital Team`,
    html: `
      <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #222; max-width: 600px; margin: 0 auto; padding: 24px;">
        <h2 style="color: #0b3d91;">Reset your password</h2>
        <p>Hi ${safeName},</p>
        <p>We received a request to reset your PrimeStone Capital password.</p>
        <p style="margin: 28px 0;">
          <a href="${resetUrl}"
             style="display: inline-block; padding: 14px 32px; background-color: #0b3d91; color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: bold;">
            Reset my password
          </a>
        </p>
        <p style="font-size: 13px; color: #555;">This link expires in 30 minutes. If the button doesn't work, copy this URL into your browser:</p>
        <p style="font-size: 12px; color: #0b3d91; word-break: break-all;">${resetUrl}</p>
        <p style="color: #b00020; font-size: 14px;"><strong>If you didn't request this, you can safely ignore this email — your password won't change.</strong></p>
        <p>— The PrimeStone Capital Team</p>
      </div>
    `,
  });
}

export async function sendPasswordChangedEmail({ to, firstName }) {
  const safeName = firstName?.trim() || "there";

  return sendEmail({
    to,
    subject: "Your PrimeStone Capital password was changed",
    text: `Hi ${safeName},

Your PrimeStone Capital password was just changed successfully.

If this wasn't you, contact us immediately at ${process.env.SUPPORT_EMAIL || "support@primestonecapital.com"}.

— The PrimeStone Capital Team`,
    html: `
      <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #222; max-width: 600px; margin: 0 auto; padding: 24px;">
        <h2 style="color: #0b3d91;">Password changed</h2>
        <p>Hi ${safeName},</p>
        <p>Your PrimeStone Capital password was just changed successfully.</p>
        <p style="color: #b00020;"><strong>If this wasn't you, contact us immediately at ${process.env.SUPPORT_EMAIL || "support@primestonecapital.com"}.</strong></p>
        <p>— The PrimeStone Capital Team</p>
      </div>
    `,
  });
}
