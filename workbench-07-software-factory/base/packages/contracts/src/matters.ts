import { z } from 'zod';
import { PaginationQuerySchema, paginated } from './common';

export const MatterStatusSchema = z.enum(['open', 'closed']);

export const MatterSchema = z.object({
  id: z.uuid(),
  title: z.string(),
  clientName: z.string(),
  status: MatterStatusSchema,
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type Matter = z.infer<typeof MatterSchema>;

export const CreateMatterInput = z.object({
  title: z.string().trim().min(1).max(200),
  clientName: z.string().trim().min(1).max(200),
});
export type CreateMatterInput = z.infer<typeof CreateMatterInput>;

export const UpdateMatterInput = z
  .object({
    title: z.string().trim().min(1).max(200),
    clientName: z.string().trim().min(1).max(200),
    status: MatterStatusSchema,
  })
  .partial()
  .refine((value) => Object.keys(value).length > 0, 'At least one field is required');
export type UpdateMatterInput = z.infer<typeof UpdateMatterInput>;

export const MatterListQuery = PaginationQuerySchema.extend({
  status: MatterStatusSchema.optional(),
});
export type MatterListQuery = z.infer<typeof MatterListQuery>;

export const MatterPageSchema = paginated(MatterSchema);

export const MatterIdParam = z.object({ id: z.uuid() });
