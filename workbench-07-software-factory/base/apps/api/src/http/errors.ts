import type { ErrorRequestHandler } from 'express';
import { ZodError } from 'zod';
import { logger } from '../logging/logger';

export class AppError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
  }
}

export const notFound = (entity: string) => new AppError(404, 'not_found', `${entity} not found`);

export const errorMiddleware: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof AppError) {
    res.status(err.status).json({ error: { code: err.code, message: err.message } });
    return;
  }
  const malformedId = (err as { code?: string }).code === '22P02';
  if (err instanceof ZodError || malformedId) {
    res.status(400).json({ error: { code: 'validation_error', message: 'Invalid request' } });
    return;
  }
  logger.error('unhandled_error', { name: err instanceof Error ? err.name : 'unknown' });
  res.status(500).json({ error: { code: 'internal_error', message: 'Internal server error' } });
};
