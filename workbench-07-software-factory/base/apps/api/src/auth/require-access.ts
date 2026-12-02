import type { RequestHandler } from 'express';
import { db } from '../db/knex';
import { AppError } from '../http/errors';

// Actions are `<resource>:<verb>`, for example `matters:create`.
const ROLE_VERBS: Record<string, readonly string[]> = {
  admin: ['read', 'create', 'update', 'delete'],
  member: ['read', 'create', 'update'],
  viewer: ['read'],
};

export const requireAccess =
  (action: string): RequestHandler =>
  async (req, _res, next) => {
    const verb = action.split(':')[1] ?? '';
    const membership = await db('memberships')
      .where({ user_id: req.user?.id, tenant_id: req.tenantId })
      .first('role');
    if (!membership || !ROLE_VERBS[membership.role]?.includes(verb)) {
      throw new AppError(403, 'forbidden', 'Access denied');
    }
    next();
  };
