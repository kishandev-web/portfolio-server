import dotenv from 'dotenv';

dotenv.config();

const parseOrigins = (raw: string | undefined): string[] => {
  if (!raw || raw.trim() === '') {
    return ['http://localhost:5173'];
  }
  return raw
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
};

const isRealValue = (value: string | undefined): value is string => {
  if (!value) return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (trimmed.includes('your-email@example.com')) return false;
  if (trimmed.includes('your-app-password')) return false;
  return true;
};

const smtpHost = process.env.SMTP_HOST?.trim() || '';
const smtpPort = Number.parseInt(process.env.SMTP_PORT || '587', 10);
const smtpSecure = process.env.SMTP_SECURE === 'true' || smtpPort === 465;
const smtpUser = process.env.SMTP_USER?.trim() || '';
const smtpPass = process.env.SMTP_PASS?.trim() || '';
const mailTo = process.env.MAIL_TO?.trim() || smtpUser;
const mailFrom = process.env.MAIL_FROM?.trim() || smtpUser;

export const env = {
  port: Number.parseInt(process.env.PORT || '5000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  isProduction: process.env.NODE_ENV === 'production',
  clientOrigins: parseOrigins(process.env.CLIENT_ORIGIN),
  smtp: {
    host: smtpHost,
    port: Number.isNaN(smtpPort) ? 587 : smtpPort,
    secure: smtpSecure,
    user: smtpUser,
    pass: smtpPass,
    mailFrom,
    mailTo,
    isConfigured:
      isRealValue(smtpHost) &&
      isRealValue(smtpUser) &&
      isRealValue(smtpPass) &&
      isRealValue(mailTo),
  },
} as const;
