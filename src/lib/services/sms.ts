// src/lib/services/sms.ts
// Abstracted SMS service — supports Twilio, MSG91, or console fallback

interface SmsOptions {
  to: string;
  message: string;
}

async function sendSms(options: SmsOptions): Promise<boolean> {
  // Try Twilio
  const twilioSid = process.env.TWILIO_ACCOUNT_SID;
  const twilioToken = process.env.TWILIO_AUTH_TOKEN;
  const twilioFrom = process.env.TWILIO_PHONE_NUMBER;

  if (twilioSid && twilioToken && twilioFrom) {
    try {
      const auth = Buffer.from(`${twilioSid}:${twilioToken}`).toString("base64");
      const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${twilioSid}/Messages.json`, {
        method: "POST",
        headers: { Authorization: `Basic ${auth}`, "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ To: options.to, From: twilioFrom, Body: options.message }),
      });
      return res.ok;
    } catch (e) { console.error("Twilio error:", e); }
  }

  // Fallback: log to console
  console.log("\n═══════════════════════════════════════════");
  console.log(`📱 SMS TO: ${options.to}`);
  console.log(`   MESSAGE: ${options.message}`);
  console.log("═══════════════════════════════════════════\n");
  return true;
}

export async function sendOtp(phone: string, otp: string): Promise<boolean> {
  return sendSms({
    to: phone,
    message: `Your ClearCut verification code is: ${otp}. Valid for 5 minutes. Do not share this code.`,
  });
}

export async function sendPasswordResetOtp(phone: string, otp: string): Promise<boolean> {
  return sendSms({
    to: phone,
    message: `Your ClearCut password reset code is: ${otp}. Valid for 10 minutes. Do not share this code.`,
  });
}
