import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { delay, http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from '../App';
import { server } from '../mocks/server';

// Copied by the checker into apps/web/src/__checker__ for one run, then removed.
// The tests drive the real <App /> and fake only the network, through the same msw
// server the repository's own tests use, so they depend on text and requests only.

export { describe, expect, fireEvent, it, screen, userEvent, within };
export const TASK = Number((process.env.CHECK_TASK ?? 'T99').replace(/\D/g, ''));

export const uuid = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const STAMP = '2026-01-01T00:00:00.000Z';
export const base = (id: string) => ({ id, createdAt: STAMP, updatedAt: STAMP });

// Until T15 the app shows M/D/YYYY, from T15 on YYYY-MM-DD.
export const shown = (iso: string) => {
  if (TASK >= 15) return iso;
  const [y, m, d] = iso.split('-');
  return `${Number(m)}/${Number(d)}/${y}`;
};

export type Req = { method: string; path: string; params: URLSearchParams; body?: any };
export let requests: Req[] = [];
beforeEach(() => {
  requests = [];
});
export const requestsTo = (method: string, path: string) => requests.filter((r) => r.method === method && r.path === path);

export const matterRow = (n: number, over: object = {}) => ({
  ...base(uuid(100 + n)),
  title: `Matter ${String.fromCharCode(64 + n)}`,
  clientName: 'Acme',
  clientId: null,
  status: 'open',
  closedAt: null,
  ...over,
});
export const clientRow = (n: number, over: object = {}) => ({
  ...base(uuid(200 + n)),
  name: `Client ${String.fromCharCode(64 + n)}`,
  email: `client.${n}@example.test`,
  phone: null,
  ...over,
});

const slice = (rows: unknown[], params: URLSearchParams) => {
  const page = Number(params.get('page') ?? 1);
  const pageSize = Number(params.get('pageSize') ?? 10);
  return { items: rows.slice((page - 1) * pageSize, page * pageSize), page, pageSize, total: rows.length };
};

export function mockList(path: string, rows: (params: URLSearchParams) => unknown[], opts: { delayMs?: number; fail?: boolean } = {}) {
  server.use(
    http.get(path, async ({ request }) => {
      const params = new URL(request.url).searchParams;
      requests.push({ method: 'GET', path, params });
      if (opts.delayMs) await delay(opts.delayMs);
      if (opts.fail) return HttpResponse.json({ error: { code: 'internal_error', message: 'x' } }, { status: 500 });
      return HttpResponse.json(slice(rows(params), params));
    }),
  );
}

export function mockWrite(method: 'post' | 'patch', path: string, reply: (body: any) => unknown, status = 200) {
  server.use(
    http[method](path, async ({ request }) => {
      const text = await request.text();
      const body = text ? JSON.parse(text) : undefined;
      requests.push({ method: method.toUpperCase(), path, params: new URL(request.url).searchParams, body });
      return HttpResponse.json(reply(body) as never, { status });
    }),
  );
}

// The two parents every page may ask for. Pages that list them replace these handlers.
export function mockParents() {
  mockList('/api/matters', () => [matterRow(1), matterRow(2)]);
  mockList('/api/clients', () => [clientRow(1), clientRow(2)]);
}

export function renderApp() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <App />
    </QueryClientProvider>,
  );
}

export async function openPage(nav: string | RegExp, heading: string) {
  renderApp();
  await userEvent.click(await screen.findByRole('button', { name: nav }));
  await screen.findByRole('heading', { name: heading });
}

export const nextButton = () => screen.getByRole('button', { name: 'Next' });
export const previousButton = () => screen.getByRole('button', { name: 'Previous' });

type Parent = { label: 'Matter' | 'Client'; key: 'matterId' | 'clientId'; path: string; names: [string, string]; ids: [string, string] };
export const matterParent: Parent = {
  label: 'Matter',
  key: 'matterId',
  path: '/api/matters',
  names: ['Matter A', 'Matter B'],
  ids: [uuid(101), uuid(102)],
};
export const clientParent: Parent = {
  label: 'Client',
  key: 'clientId',
  path: '/api/clients',
  names: ['Client A', 'Client B'],
  ids: [uuid(201), uuid(202)],
};

export type PageSpec = {
  nav: string;
  heading: string;
  path: string;
  parent?: Parent;
  loading?: string;
  error: string;
  row: (i: number, parentId?: string) => any;
  show: (row: any) => Promise<unknown>;
  fields: () => Promise<void>;
  labels: string[];
  submit: string;
  post: (parentId?: string) => object;
  created: (parentId?: string) => any;
};

export function pageSuite(s: PageSpec) {
  const setup = (opts: { fail?: boolean; delayMs?: number } = {}) => {
    mockParents();
    const store: any[] = [];
    const parents = s.parent ? s.parent.ids : [undefined];
    const all = (pid?: string) => [
      ...store.filter((r) => !s.parent || r[s.parent.key] === pid),
      ...Array.from({ length: pid === parents[1] && s.parent ? 1 : 12 }, (_, i) => s.row(i + 1, pid)),
    ];
    mockList(s.path, (params) => all(s.parent ? (params.get(s.parent.key) ?? undefined) : undefined), opts);
    mockWrite(
      'post',
      s.path,
      (body) => {
        const row = { ...s.created(body[s.parent?.key ?? '']), ...body };
        store.unshift(row);
        return row;
      },
      201,
    );
  };

  describe(`${s.heading} page`, () => {
    it('shows the heading, the form and the first page of the first parent', async () => {
      setup();
      await openPage(s.nav, s.heading);
      if (s.parent) {
        const select = (await screen.findByLabelText(s.parent.label)) as HTMLSelectElement;
        await within(select).findByRole('option', { name: s.parent.names[0] });
        expect(within(select).getAllByRole('option').map((o) => o.textContent)).toEqual(s.parent.names);
        expect(select.value).toBe(s.parent.ids[0]);
      }
      for (const label of s.labels) expect(screen.getByLabelText(label)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: s.submit })).toBeInTheDocument();
      await s.show(s.row(1, s.parent?.ids[0]));
      expect(await screen.findByText('Page 1 of 2')).toBeInTheDocument();
      const asked = requestsTo('GET', s.path).at(-1)!;
      if (s.parent) expect(asked.params.get(s.parent.key)).toBe(s.parent.ids[0]);
      expect(Number(asked.params.get('pageSize') ?? 10)).toBe(10);
    });

    it('paginates ten per page with Previous and Next', async () => {
      setup();
      await openPage(s.nav, s.heading);
      await s.show(s.row(1, s.parent?.ids[0]));
      expect(previousButton()).toBeDisabled();
      await userEvent.click(nextButton());
      await s.show(s.row(11, s.parent?.ids[0]));
      expect(await screen.findByText('Page 2 of 2')).toBeInTheDocument();
      expect(nextButton()).toBeDisabled();
      await userEvent.click(previousButton());
      await s.show(s.row(1, s.parent?.ids[0]));
    });

    if (s.parent) {
      const parent = s.parent;
      it('lists the items of the selected parent', async () => {
        setup();
        await openPage(s.nav, s.heading);
        const select = (await screen.findByLabelText(parent.label)) as HTMLSelectElement;
        await within(select).findByRole('option', { name: parent.names[1] });
        await userEvent.selectOptions(select, parent.ids[1]);
        await s.show(s.row(1, parent.ids[1]));
        expect(await screen.findByText('Page 1 of 1')).toBeInTheDocument();
        expect(requestsTo('GET', s.path).at(-1)!.params.get(parent.key)).toBe(parent.ids[1]);
      });
    }

    it('creates an item from the form and lists it', async () => {
      setup();
      await openPage(s.nav, s.heading);
      const pid = s.parent?.ids[0];
      if (s.parent) await within((await screen.findByLabelText(s.parent.label)) as HTMLSelectElement).findByRole('option', { name: s.parent.names[0] });
      await s.fields();
      await userEvent.click(screen.getByRole('button', { name: s.submit }));
      await screen.findByText('Page 1 of 2');
      const sent = requestsTo('POST', s.path);
      expect(sent).toHaveLength(1);
      expect(sent[0]!.body).toMatchObject(s.post(pid));
      await s.show({ ...s.created(pid), ...sent[0]!.body });
    });

    it(`says "${s.error}" when loading fails`, async () => {
      setup({ fail: true });
      await openPage(s.nav, s.heading);
      expect(await screen.findByText(s.error)).toBeInTheDocument();
    });

    if (s.loading) {
      it(`says "${s.loading}" while loading`, async () => {
        setup({ delayMs: 150 });
        await openPage(s.nav, s.heading);
        expect(await screen.findByText(s.loading!)).toBeInTheDocument();
        await s.show(s.row(1));
        expect(screen.queryByText(s.loading!)).not.toBeInTheDocument();
      });
    }
  });
}

export const type = async (label: string, value: string) => userEvent.type(screen.getByLabelText(label), value);
export const setDate = (label: string, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });
export const showText = (text: string) => async () => screen.findByText(text);
