import {
  base, clientParent, describe, expect, it, mockList, mockParents, mockWrite, openPage, pageSuite, requestsTo, screen, setDate,
  shown, type, uuid, userEvent, within,
} from './_support';

const money = (cents: number) => `$${(cents / 100).toFixed(2)}`;
const row = (i: number, clientId?: string) => ({
  ...base(uuid(1000 + i)),
  clientId,
  amountCents: 120000 + i,
  issuedOn: '2026-04-15',
  status: 'sent',
  paidOn: null,
});

pageSuite({
  nav: 'Invoices',
  heading: 'Invoices',
  path: '/api/invoices',
  parent: clientParent,
  error: 'Could not load invoices.',
  row,
  show: (r) => screen.findByText(`${money(r.amountCents)} - ${r.status} - issued ${shown(r.issuedOn)}`),
  labels: ['Amount', 'Issued on', 'Status'],
  submit: 'Add invoice',
  fields: async () => {
    await type('Amount', '1250.50');
    setDate('Issued on', '2026-04-15');
    await userEvent.selectOptions(screen.getByLabelText('Status'), 'sent');
  },
  post: (clientId) => ({ clientId, amountCents: 125050, issuedOn: '2026-04-15', status: 'sent' }),
  created: (clientId) => row(99, clientId),
});

describe('Invoices form defaults', () => {
  it('offers draft, sent and paid with draft as the default', async () => {
    mockParents();
    mockList('/api/invoices', () => []);
    mockWrite('post', '/api/invoices', (body) => ({ ...row(98, body.clientId), ...body }), 201);
    await openPage('Invoices', 'Invoices');
    const select = screen.getByLabelText('Status') as HTMLSelectElement;
    expect(within(select).getAllByRole('option').map((o) => o.textContent)).toEqual(['draft', 'sent', 'paid']);
    expect(select.value).toBe('draft');
    await within(screen.getByLabelText('Client') as HTMLSelectElement).findByRole('option', { name: 'Client A' });
    await type('Amount', '0.99');
    setDate('Issued on', '2026-01-02');
    await userEvent.click(screen.getByRole('button', { name: 'Add invoice' }));
    await screen.findByText('Page 1 of 1');
    expect(requestsTo('POST', '/api/invoices')[0]!.body).toMatchObject({ amountCents: 99, status: 'draft', issuedOn: '2026-01-02' });
  });
});
