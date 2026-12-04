import type { Matter, MatterListQuery } from '@base/contracts';
import { scoped, type Executor } from '../../db/tenant-scope';
import type { PageParams } from '../../http/pagination';

const TABLE = 'matters';

type MatterRow = {
  id: string;
  title: string;
  client_name: string;
  status: Matter['status'];
  created_at: Date;
  updated_at: Date;
};

const toMatter = (row: MatterRow): Matter => ({
  id: row.id,
  title: row.title,
  clientName: row.client_name,
  status: row.status,
  createdAt: row.created_at.toISOString(),
  updatedAt: row.updated_at.toISOString(),
});

export async function list(
  db: Executor,
  tenantId: string,
  filter: Pick<MatterListQuery, 'status'>,
  page: PageParams,
) {
  const base = () => {
    const query = scoped(db, TABLE, tenantId);
    return filter.status ? query.where('status', filter.status) : query;
  };
  const counted = (await base().count({ count: '*' })) as unknown as { count: string }[];
  const count = counted[0]?.count ?? '0';
  const rows = (await base()
    .orderBy([
      { column: 'created_at', order: 'desc' },
      { column: 'id', order: 'asc' },
    ])
    .limit(page.pageSize)
    .offset(page.offset)) as MatterRow[];
  return { items: rows.map(toMatter), total: Number(count) };
}

export async function findById(db: Executor, tenantId: string, id: string) {
  const row = (await scoped(db, TABLE, tenantId).where('id', id).first()) as MatterRow | undefined;
  return row ? toMatter(row) : undefined;
}

export async function insert(
  db: Executor,
  tenantId: string,
  input: { title: string; clientName: string },
) {
  const [row] = (await db(TABLE)
    .insert({ tenant_id: tenantId, title: input.title, client_name: input.clientName })
    .returning('*')) as MatterRow[];
  return toMatter(row!);
}

export async function update(
  db: Executor,
  tenantId: string,
  id: string,
  patch: { title?: string; clientName?: string; status?: Matter['status'] },
) {
  const [row] = (await scoped(db, TABLE, tenantId)
    .where('id', id)
    .update({
      ...(patch.title !== undefined && { title: patch.title }),
      ...(patch.clientName !== undefined && { client_name: patch.clientName }),
      ...(patch.status !== undefined && { status: patch.status }),
      updated_at: db.fn.now(),
    })
    .returning('*')) as MatterRow[];
  return row ? toMatter(row) : undefined;
}

export async function softDelete(db: Executor, tenantId: string, id: string) {
  const affected = await scoped(db, TABLE, tenantId)
    .where('id', id)
    .update({ deleted_at: db.fn.now(), updated_at: db.fn.now() });
  return affected > 0;
}
