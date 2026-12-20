import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { submitContact } from '../controllers/contactController';
import { env } from '../config/env';

const router = Router();

const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 8,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    ok: false,
    message: 'Too many messages sent from this connection. Please wait a few minutes and try again.',
  },
});

router.get('/health', (_req, res) => {
  res.status(200).json({
    ok: true,
    service: 'portfolio-api',
    emailMode: env.smtp.isConfigured ? 'smtp' : 'preview',
    timestamp: new Date().toISOString(),
  });
});

router.post('/contact', contactLimiter, submitContact);

export default router;
