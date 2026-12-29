import nodemailer from "nodemailer";

interface SendMailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

let cachedTestAccount: nodemailer.TestAccount | null = null;

async function getTransporter() {
  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASSWORD) {
    return {
      transporter: nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT || 587),
        secure: Number(process.env.SMTP_PORT) === 465,
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASSWORD,
        },
      }),
      isTest: false,
    };
  }

  // Free automatic test SMTP fallback (Ethereal) when no SMTP_* env vars are set
  if (!cachedTestAccount) {
    cachedTestAccount = await nodemailer.createTestAccount();
  }

  return {
    transporter: nodemailer.createTransport({
      host: "smtp.ethereal.email",
      port: 587,
      secure: false,
      auth: {
        user: cachedTestAccount.user,
        pass: cachedTestAccount.pass,
      },
    }),
    isTest: true,
  };
}

export async function sendEmail({ to, subject, html, text }: SendMailOptions) {
  try {
    const { transporter, isTest } = await getTransporter();
    const from =
      process.env.SMTP_FROM ||
      "South Quality Cane Furniture <noreply@southqualitycane.com>";

    const info = await transporter.sendMail({
      from,
      to,
      subject,
      html,
      text: text || html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim(),
    });

    const previewUrl = isTest ? nodemailer.getTestMessageUrl(info) || undefined : undefined;
    if (previewUrl) {
      console.log(`📧 Email preview (${to}): ${previewUrl}`);
    }

    return { ok: true, messageId: info.messageId, previewUrl };
  } catch (err) {
    console.error("Email send error:", err);
    return { ok: false, error: err instanceof Error ? err.message : "Email failed" };
  }
}
