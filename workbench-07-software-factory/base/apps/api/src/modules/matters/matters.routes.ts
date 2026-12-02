import { CreateMatterInput, MatterIdParam, MatterListQuery, UpdateMatterInput } from '@base/contracts';
import { Router } from 'express';
import { requireAccess } from '../../auth/require-access';
import { requireAuth } from '../../auth/require-auth';
import * as service from './matters.service';

export const mattersRouter = Router();

const actor = (req: Express.Request) => ({ tenantId: req.tenantId!, actorId: req.user!.id });

mattersRouter.get('/', requireAuth, requireAccess('matters:read'), async (req, res) => {
  const query = MatterListQuery.parse(req.query);
  res.json(await service.listMatters(req.tenantId!, query));
});

mattersRouter.get('/:id', requireAuth, requireAccess('matters:read'), async (req, res) => {
  res.json(await service.getMatter(req.tenantId!, MatterIdParam.parse(req.params).id));
});

mattersRouter.post('/', requireAuth, requireAccess('matters:create'), async (req, res) => {
  const input = CreateMatterInput.parse(req.body);
  res.status(201).json(await service.createMatter(actor(req), input));
});

mattersRouter.patch('/:id', requireAuth, requireAccess('matters:update'), async (req, res) => {
  const input = UpdateMatterInput.parse(req.body);
  res.json(await service.updateMatter(actor(req), MatterIdParam.parse(req.params).id, input));
});

mattersRouter.delete('/:id', requireAuth, requireAccess('matters:delete'), async (req, res) => {
  await service.deleteMatter(actor(req), MatterIdParam.parse(req.params).id);
  res.status(204).end();
});
