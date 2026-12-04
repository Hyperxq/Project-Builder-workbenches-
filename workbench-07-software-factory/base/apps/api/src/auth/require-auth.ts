import type { RequestHandler } from 'express';
import { z } from 'zod';
import { AppError } from '../http/errors';

declare global {
  namespace Express {
    interface Request {
      user?: { id: string };
      tenantId?: string;
    }
  }
}

// Dev auth: `Authorization: Bearer dev:<userId>` plus `X-Tenant-Id`.
export const requireAuth: RequestHandler = (req, _res, next) => {
  const match = /^Bearer dev:(.+)$/.exec(req.header('authorization') ?? '');
  const tenantId = req.header('x-tenant-id');
  const valid = z.uuid();
  if (!valid.safeParse(match?.[1]).success || !valid.safeParse(tenantId).success) {
    throw new AppError(401, 'unauthenticated', 'Authentication required');
  }
  req.user = { id: match![1]! };
  req.tenantId = tenantId!;
  next();
};
