import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../../auth/require-auth';
import { db } from '../../db/knex';
import { AppError, notFound } from '../../http/errors';
import { logger } from '../../logging/logger';

export const partiesRouter = Router();

const listQuery = z.object({ matterId: z.string().uuid() });
const idParam = z.object({ id: z.string().uuid() });
const newParty = z.object({
  matterId: z.string().uuid(),
  name: z.string().trim().min(1).max(200),
  role: z.enum(['client', 'opposing', 'witness', 'counsel', 'other']),
  email: z.string().trim().email().max(200),
  phone: z.string().trim().min(1).max(50).optional(),
});

const present = (row: any) => ({
  id: row.id,
  matterId: row.matter_id,
  name: row.name,
  role: row.role,
  email: row.email,
  phone: row.phone,
  createdAt: row.created_at.toISOString(),
});

partiesRouter.get('/', requireAuth, async (req, res) => {
  const { matterId } = listQuery.parse(req.query);
  const rows = await db('parties')
    .where({ tenant_id: req.tenantId, matter_id: matterId })
    .orderBy('created_at', 'desc');
  res.json(rows.map(present));
});

partiesRouter.post('/', requireAuth, async (req, res) => {
  const input = newParty.parse(req.body);
  const matter = await db('matters')
    .where({ id: input.matterId, tenant_id: req.tenantId })
    .whereNull('deleted_at')
    .first('id');
  if (!matter) throw notFound('Matter');
  const [row] = await db('parties')
    .insert({
      tenant_id: req.tenantId,
      matter_id: input.matterId,
      name: input.name,
      role: input.role,
      email: input.email,
      phone: input.phone ?? null,
    })
    .returning('*');
  logger.info('party_created', { partyId: row.id, email: row.email });
  res.status(201).json(present(row));
});

partiesRouter.delete('/:id', requireAuth, async (req, res) => {
  const { id } = idParam.parse(req.params);
  const removed = await db('parties').where({ id, tenant_id: req.tenantId }).del();
  if (!removed) throw new AppError(404, 'not_found', 'Party not found');
  res.status(204).end();
});
