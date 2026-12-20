import type { NextFunction, Request, Response } from 'express';
import { contactSchema } from '../validation/contactSchema';
import { sendContactEmail } from '../services/mailService';

export const submitContact = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const parsed = contactSchema.safeParse(req.body);

    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? 'form');
        if (!fieldErrors[key]) {
          fieldErrors[key] = issue.message;
        }
      }

      res.status(400).json({
        ok: false,
        message: 'Please review the highlighted fields and try again.',
        errors: fieldErrors,
      });
      return;
    }

    const result = await sendContactEmail(parsed.data);

    if (result.mode === 'preview') {
      res.status(202).json({
        ok: true,
        mode: 'preview',
        message:
          'Your message passed validation and was recorded by the server (SMTP delivery is currently in preview mode until credentials are configured in server/.env).',
      });
      return;
    }

    res.status(200).json({
      ok: true,
      mode: 'smtp',
      message: "Thank you for reaching out. Your message has been sent and I'll reply soon.",
    });
  } catch (error) {
    next(error);
  }
};
