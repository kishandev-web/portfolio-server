import nodemailer from 'nodemailer';
import { env } from '../config/env';
import type { ContactPayload } from '../validation/contactSchema';

export interface MailResult {
  delivered: boolean;
  mode: 'smtp' | 'preview';
  messageId?: string;
}

const escapeHtml = (input: string): string =>
  input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

let cachedTransporter: nodemailer.Transporter | null = null;

const getTransporter = (): nodemailer.Transporter => {
  if (!cachedTransporter) {
    cachedTransporter = nodemailer.createTransport({
      host: env.smtp.host,
      port: env.smtp.port,
      secure: env.smtp.secure,
      auth: {
        user: env.smtp.user,
        pass: env.smtp.pass,
      },
    });
  }
  return cachedTransporter;
};

export const sendContactEmail = async (payload: ContactPayload): Promise<MailResult> => {
  if (!env.smtp.isConfigured) {
    console.info('[contact:preview] Validated submission received (SMTP not configured):', {
      name: payload.name,
      email: payload.email,
      subject: payload.subject,
      receivedAt: new Date().toISOString(),
    });

    return {
      delivered: false,
      mode: 'preview',
    };
  }

  const transporter = getTransporter();
  const safeName = escapeHtml(payload.name);
  const safeEmail = escapeHtml(payload.email);
  const safeSubject = escapeHtml(payload.subject);
  const safeMessage = escapeHtml(payload.message).replace(/\n/g, '<br />');

  const textBody = [
    'New portfolio contact inquiry',
    '-----------------------------',
    `Name: ${payload.name}`,
    `Email: ${payload.email}`,
    `Subject: ${payload.subject}`,
    '',
    'Message:',
    payload.message,
  ].join('\n');

  const htmlBody = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; background: #0A0B0D; color: #F1EFEA; padding: 32px; border: 1px solid #22252C; border-radius: 8px;">
      <p style="font-size: 11px; letter-spacing: 0.14em; text-transform: uppercase; color: #34D399; margin: 0 0 12px;">Portfolio Contact Inquiry</p>
      <h2 style="font-size: 20px; font-weight: 600; margin: 0 0 24px; color: #F1EFEA;">${safeSubject}</h2>
      <table style="width: 100%; border-collapse: collapse; margin-bottom: 24px; font-size: 14px;">
        <tr>
          <td style="padding: 8px 0; color: #8F96A3; width: 90px;">From</td>
          <td style="padding: 8px 0; color: #F1EFEA;">${safeName}</td>
        </tr>
        <tr>
          <td style="padding: 8px 0; color: #8F96A3;">Email</td>
          <td style="padding: 8px 0;"><a href="mailto:${safeEmail}" style="color: #34D399; text-decoration: none;">${safeEmail}</a></td>
        </tr>
      </table>
      <div style="padding: 16px; background: #14171D; border-left: 2px solid #34D399; font-size: 14px; line-height: 1.6; color: #E2E0DA;">
        ${safeMessage}
      </div>
    </div>
  `;

  const info = await transporter.sendMail({
    from: env.smtp.mailFrom,
    to: env.smtp.mailTo,
    replyTo: payload.email,
    subject: `[Portfolio] ${payload.subject}`,
    text: textBody,
    html: htmlBody,
  });

  return {
    delivered: true,
    mode: 'smtp',
    messageId: info.messageId,
  };
};
