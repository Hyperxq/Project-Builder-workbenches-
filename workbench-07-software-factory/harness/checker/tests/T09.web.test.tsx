import {
  base, clientRow, describe, expect, it, matterRow, mockList, mockWrite, renderApp, requestsTo, screen, type, userEvent, uuid,
} from './_support';

function setup(open: number, closed = 3) {
  let openCount = open;
  const rows = (params: URLSearchParams) => {
    const mk = (n: number, status: string) => matterRow(1, { id: uuid(800 + n), title: `Matter ${n}`, status });
    const openRows = Array.from({ length: openCount }, (_, i) => mk(i + 1, 'open'));
    const closedRows = Array.from({ length: closed }, (_, i) => mk(500 + i, 'closed'));
    return params.get('status') === 'open' ? openRows : [...openRows, ...closedRows];
  };
  mockList('/api/matters', rows, { delayMs: 150 });
  mockList('/api/clients', () => [clientRow(1)]);
  mockWrite(
    'post',
    '/api/matters',
    (body) => {
      openCount += 1;
      return { ...base(uuid(900)), clientId: null, status: 'open', closedAt: null, ...body };
    },
    201,
  );
}

describe('T09 open matters count in the navigation', () => {
  it('shows just Matters while loading, then Matters (12) from the status=open list', async () => {
    setup(12);
    renderApp();
    expect(screen.getByRole('button', { name: 'Matters' })).toBeInTheDocument();
    expect(await screen.findByRole('button', { name: 'Matters (12)' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Clients' })).toBeInTheDocument();
    expect(requestsTo('GET', '/api/matters').some((r) => r.params.get('status') === 'open')).toBe(true);
  });

  it('shows Matters (0) when no matter is open', async () => {
    setup(0, 4);
    renderApp();
    expect(await screen.findByRole('button', { name: 'Matters (0)' })).toBeInTheDocument();
  });

  it('updates after a matter is created', async () => {
    setup(12);
    renderApp();
    await screen.findByRole('button', { name: 'Matters (12)' });
    await type('Title', 'Brand new matter');
    await type('Client', 'Hooli');
    await userEvent.click(screen.getByRole('button', { name: 'Create matter' }));
    expect(await screen.findByRole('button', { name: 'Matters (13)' })).toBeInTheDocument();
  });
});
