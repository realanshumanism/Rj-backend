const nodemailer = require("nodemailer");

const isSmtpConfigured = () => {
  return Boolean(
    typeof process.env.SMTP_USER === "string" &&
      process.env.SMTP_USER.trim() &&
      typeof process.env.SMTP_PASS === "string" &&
      process.env.SMTP_PASS.replace(/\s+/g, "").trim()
  );
};

const createTransporter = () => {
  const user = process.env.SMTP_USER.trim();
  const pass = process.env.SMTP_PASS.replace(/\s+/g, "").trim();

  return nodemailer.createTransport({
    service: "gmail",
    auth: {
      user,
      pass,
    },
  });
};

/**
 * Send a 6-digit password reset OTP email to the admin Gmail account.
 */
const sendAdminResetOtpEmail = async ({ toEmail, adminName, otp }) => {
  if (!isSmtpConfigured()) {
    throw new Error("SMTP email service is not configured on the server.");
  }

  const transporter = createTransporter();
  const fromAddress =
    (typeof process.env.SMTP_FROM === "string" && process.env.SMTP_FROM.trim()) ||
    `RJ Anshuman Studio <${process.env.SMTP_USER.trim()}>`;

  const mailOptions = {
    from: fromAddress,
    to: toEmail,
    subject: "RJ Anshuman Admin Studio — Password Reset Verification Code",
    text: [
      `Hello ${adminName || "Admin"},`,
      "",
      "We received a request to reset your RJ Anshuman Admin Studio password.",
      `Your 6-digit verification code is: ${otp}`,
      "",
      "This code expires in 10 minutes and allows up to 5 attempts.",
      "If you did not request this reset, you can safely ignore this email.",
    ].join("\n"),
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; background: #171717; color: #ffffff; padding: 28px; border-radius: 16px; border: 1px solid #333333;">
        <div style="margin-bottom: 18px;">
          <span style="display: inline-block; background: #FF5A1F; color: #ffffff; font-weight: 800; font-size: 11px; letter-spacing: 1px; padding: 5px 10px; border-radius: 999px; text-transform: uppercase;">
            RJ Anshuman Studio
          </span>
        </div>
        <h2 style="margin: 0 0 10px; font-size: 20px; color: #ffffff;">Admin Password Reset</h2>
        <p style="margin: 0 0 18px; color: #D1D1D1; font-size: 14px; line-height: 1.5;">
          Hello ${adminName || "Admin"}, use the verification code below to reset your Studio Management Portal password:
        </p>
        <div style="background: #222222; border: 1px solid #FF5A1F; border-radius: 12px; padding: 18px; text-align: center; margin-bottom: 18px;">
          <span style="font-family: monospace; font-size: 32px; font-weight: 800; letter-spacing: 8px; color: #FF9F1C;">
            ${otp}
          </span>
        </div>
        <p style="margin: 0; color: #999999; font-size: 12px; line-height: 1.5;">
          This code expires in <strong style="color: #ffffff;">10 minutes</strong>. If you did not request a password reset, please ignore this email.
        </p>
      </div>
    `,
  };

  return transporter.sendMail(mailOptions);
};

module.exports = {
  isSmtpConfigured,
  sendAdminResetOtpEmail,
};
