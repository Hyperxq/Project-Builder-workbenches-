import {
  MatterPageSchema,
  MatterSchema,
  type CreateMatterInput,
  type MatterListQuery,
} from '@base/contracts';
import { authHeaders } from '../../lib/session';

async function request(path: string, init?: RequestInit) {
  const res = await fetch(path, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
  });
  if (!res.ok) throw new Error(`Request failed with status ${res.status}`);
  return res.json();
}

export async function fetchMatters(query: Pick<MatterListQuery, 'page' | 'pageSize'>) {
  const params = new URLSearchParams({ page: String(query.page), pageSize: String(query.pageSize) });
  return MatterPageSchema.parse(await request(`/api/matters?${params}`));
}

export async function fetchMatter(id: string) {
  return MatterSchema.parse(await request(`/api/matters/${id}`));
}

export async function postMatter(input: CreateMatterInput) {
  return MatterSchema.parse(
    await request('/api/matters', { method: 'POST', body: JSON.stringify(input) }),
  );
}
