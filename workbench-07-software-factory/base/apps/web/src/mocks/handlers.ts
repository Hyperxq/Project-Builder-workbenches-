import { http, HttpResponse } from 'msw';
import type { Matter } from '@base/contracts';

const matters: Matter[] = Array.from({ length: 12 }, (_, i) => ({
  id: `00000000-0000-4000-8000-0000000000${String(i + 10)}`,
  title: `Matter ${i + 1}`,
  clientName: 'Initech',
  status: 'open',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
}));

export const mattersHandlers = [
  http.get('/api/matters', ({ request }) => {
    const url = new URL(request.url);
    const page = Number(url.searchParams.get('page') ?? 1);
    const pageSize = Number(url.searchParams.get('pageSize') ?? 10);
    return HttpResponse.json({
      items: matters.slice((page - 1) * pageSize, page * pageSize),
      page,
      pageSize,
      total: matters.length,
    });
  }),
  http.post('/api/matters', async ({ request }) => {
    const input = (await request.json()) as { title: string; clientName: string };
    const matter: Matter = {
      id: crypto.randomUUID(),
      ...input,
      status: 'open',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    matters.unshift(matter);
    return HttpResponse.json(matter, { status: 201 });
  }),
];

export const handlers = [...mattersHandlers];
