import type { NextFunction, Request, Response } from 'express';
import { env } from '../config/env';

interface HttpError extends Error {
  status?: number;
  statusCode?: number;
  type?: string;
}

export const notFoundHandler = (req: Request, res: Response): void => {
  res.status(404).json({
    ok: false,
    message: `Route ${req.method} ${req.originalUrl} not found.`,
  });
};

export const errorHandler = (
  err: HttpError,
  _req: Request,
  res: Response,
  _next: NextFunction
): void => {
  if (err.type === 'entity.parse.failed') {
    res.status(400).json({
      ok: false,
      message: 'Invalid JSON payload.',
    });
    return;
  }

  if (err.message === 'Not allowed by CORS') {
    res.status(403).json({
      ok: false,
      message: 'Origin is not permitted by CORS policy.',
    });
    return;
  }

  const status = err.status || err.statusCode || 500;

  if (!env.isProduction) {
    console.error('[server:error]', err);
  }

  res.status(status).json({
    ok: false,
    message:
      status >= 500
        ? 'Unable to process your request right now. Please try again later.'
        : err.message,
  });
};
