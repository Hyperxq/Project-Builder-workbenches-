import type { Paginated } from '@base/contracts';

export const MAX_PAGE_SIZE = 100;

export type PageParams = { page: number; pageSize: number; offset: number };

export function parsePagination(query: { page: number; pageSize: number }): PageParams {
  const pageSize = Math.min(Math.max(query.pageSize, 1), MAX_PAGE_SIZE);
  const page = Math.max(query.page, 1);
  return { page, pageSize, offset: (page - 1) * pageSize };
}

export function toPage<T>(items: T[], total: number, params: PageParams): Paginated<T> {
  return { items, page: params.page, pageSize: params.pageSize, total };
}
