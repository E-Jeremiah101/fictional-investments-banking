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
  const appUrl = process.env.CLIENT_URL || "https://primestonecapitals.com";
  const supportEmail =
    process.env.SUPPORT_EMAIL || "support@primestonecapitals.com";

  return sendEmail({
    to,
    subject: "Welcome to PrimeStone Capitals",
    text: `Hi ${safeName},

Welcome to PrimeStone Capitals. Your account has been created successfully.

You can sign in any time using the email address and password you chose during registration.

Sign in: ${appUrl}/login

If you didn't create this account, please contact us at ${supportEmail}.

— The PrimeStone Capitals Team`,
    html: `
      <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #222; max-width: 600px; margin: 0 auto; padding: 24px;">
        <h2 style="color: #0b3d91;">Welcome to PrimeStone Capitals</h2>
        <p>Hi ${safeName},</p>
        <p>Your account has been created successfully. You can sign in any time using the email address and password you chose during registration.</p>
        <p style="margin: 24px 0;">
          <a href="${appUrl}/login"
             style="display: inline-block; padding: 12px 28px; background-color: #0b3d91; color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: bold;">
            Sign in to your account
          </a>
        </p>
        <p style="color: #b00020; font-size: 14px;"><strong>If you didn't create this account, please contact us at ${supportEmail}.</strong></p>
        <p>— The PrimeStone Capitals Team</p>
      </div>
    `,
  });
}

export async function sendPasswordResetEmail({ to, firstName, resetUrl }) {
  const safeName = firstName?.trim() || "there";
  const supportEmail =
    process.env.SUPPORT_EMAIL || "support@primestonecapitals.com";

  return sendEmail({
    to,
    subject: "Reset your password",
    text: `Hi ${safeName},

We received a request to reset the password for your PrimeStone Capitals account.

Reset it here (this link expires in 30 minutes):
${resetUrl}

If you didn't request this, you can ignore this email and your password will stay the same.

Need help? Contact us at ${supportEmail}.

— The PrimeStone Capitals Team`,
    html: `
      <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #222; max-width: 600px; margin: 0 auto; padding: 24px;">
        <h2 style="color: #0b3d91;">Reset your password</h2>
        <p>Hi ${safeName},</p>
        <p>We received a request to reset the password for your PrimeStone Capitals account.</p>
        <p style="margin: 24px 0;">
          <a href="${resetUrl}"
             style="display: inline-block; padding: 12px 28px; background-color: #0b3d91; color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: bold;">
            Reset my password
          </a>
        </p>
        <p style="font-size: 13px; color: #555;">This link expires in 30 minutes. If the button doesn't work, copy this address into your browser:</p>
        <p style="font-size: 12px; color: #0b3d91; word-break: break-all;">${resetUrl}</p>
        <p style="color: #b00020; font-size: 14px;"><strong>If you didn't request this, you can ignore this email and your password will stay the same.</strong></p>
        <p style="font-size: 13px; color: #555;">Need help? Contact us at ${supportEmail}.</p>
        <p>— The PrimeStone Capitals Team</p>
      </div>
    `,
  });
}

export async function sendPasswordChangedEmail({ to, firstName }) {
  const safeName = firstName?.trim() || "there";
  const supportEmail =
    process.env.SUPPORT_EMAIL || "support@primestonecapitals.com";

  return sendEmail({
    to,
    subject: "Your PrimeStone Capitals password was changed",
    text: `Hi ${safeName},

The password for your PrimeStone Capitals account was just changed.

If this was you, no action is needed.

If this wasn't you, please contact us right away at ${supportEmail}.

— The PrimeStone Capitals Team`,
    html: `
      <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #222; max-width: 600px; margin: 0 auto; padding: 24px;">
        <h2 style="color: #0b3d91;">Password changed</h2>
        <p>Hi ${safeName},</p>
        <p>The password for your PrimeStone Capitals account was just changed.</p>
        <p>If this was you, no action is needed.</p>
        <p style="color: #b00020; font-size: 14px;"><strong>If this wasn't you, please contact us right away at ${supportEmail}.</strong></p>
        <p>— The PrimeStone Capitals Team</p>
      </div>
    `,
  });
}