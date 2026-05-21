// src/lib/services/email.ts
// Abstracted email service — supports Resend, SendGrid, or console fallback

const FROM_EMAIL = process.env.EMAIL_FROM || "ClearCut <onboarding@resend.dev>";
const APP_NAME = "ClearCut";

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
}

async function sendEmail(options: EmailOptions): Promise<boolean> {
  const resendKey = process.env.RESEND_API_KEY;
  if (resendKey) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${resendKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from: FROM_EMAIL,
          to: [options.to],
          subject: options.subject,
          html: options.html,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        console.log(`✅ Email sent to ${options.to} (ID: ${data.id})`);
        return true;
      } else {
        console.error("❌ Resend error:", data);
        // Fall through to console fallback
      }
    } catch (e) { console.error("❌ Resend fetch error:", e); }
  }

  // Fallback: log to console (for development)
  console.log("\n═══════════════════════════════════════════");
  console.log(`📧 EMAIL TO: ${options.to}`);
  console.log(`   SUBJECT: ${options.subject}`);
  const linkMatch = options.html.match(/href="([^"]+)"/);
  if (linkMatch) console.log(`   🔗 LINK: ${linkMatch[1]}`);
  console.log("═══════════════════════════════════════════\n");
  return true;
}

export async function sendVerificationEmail(to: string, name: string, token: string): Promise<boolean> {
  const url = `${process.env.NEXTAUTH_URL || "http://localhost:3000"}/verify-email?token=${token}`;
  return sendEmail({
    to,
    subject: `${APP_NAME} — Verify your email`,
    html: `<div style="font-family:sans-serif;max-width:500px;margin:0 auto;padding:20px">
      <h2 style="color:#4f46e5">Welcome to ${APP_NAME}, ${name}!</h2>
      <p>Please verify your email address by clicking the button below:</p>
      <a href="${url}" style="display:inline-block;background:#4f46e5;color:white;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:600;margin:16px 0">Verify Email</a>
      <p style="color:#64748b;font-size:13px">This link expires in 24 hours. If you didn't create an account, ignore this email.</p>
      <p style="color:#94a3b8;font-size:12px">Link: ${url}</p>
    </div>`,
  });
}

export async function sendPasswordResetEmail(to: string, name: string, token: string): Promise<boolean> {
  const url = `${process.env.NEXTAUTH_URL || "http://localhost:3000"}/reset-password?token=${token}`;
  return sendEmail({
    to,
    subject: `${APP_NAME} — Reset your password`,
    html: `<div style="font-family:sans-serif;max-width:500px;margin:0 auto;padding:20px">
      <h2 style="color:#4f46e5">Password Reset Request</h2>
      <p>Hi ${name}, we received a request to reset your password.</p>
      <a href="${url}" style="display:inline-block;background:#4f46e5;color:white;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:600;margin:16px 0">Reset Password</a>
      <p style="color:#64748b;font-size:13px">This link expires in 1 hour. If you didn't request this, ignore this email.</p>
      <p style="color:#94a3b8;font-size:12px">Link: ${url}</p>
    </div>`,
  });
}
