import {
  base, clientParent, describe, expect, it, mockList, mockParents, mockWrite, openPage, requestsTo, screen, uuid, userEvent,
} from './_support';

const invoice = (n: number, over: object) => ({
  ...base(uuid(1700 + n)),
  clientId: clientParent.ids[0],
  amountCents: 1000,
  issuedOn: '2026-03-07',
  status: 'sent',
  paidOn: null,
  ...over,
});

describe('T20 paying an invoice from the page', () => {
  it('shows Mark paid only on unpaid invoices and pays on click', async () => {
    mockParents();
    const rows = [invoice(1, {}), invoice(2, { status: 'paid', paidOn: '2026-03-09' })];
    mockList('/api/invoices', () => rows);
    mockWrite('post', `/api/invoices/${uuid(1701)}/pay`, () => {
      rows[0] = invoice(1, { status: 'paid', paidOn: '2026-03-09' });
      return rows[0];
    });
    await openPage('Invoices', 'Invoices');
    expect(await screen.findByText('$10.00 - sent - issued 2026-03-07')).toBeInTheDocument();
    expect(screen.getByText('$10.00 - paid - issued 2026-03-07 - paid on 2026-03-09')).toBeInTheDocument();
    const buttons = screen.getAllByRole('button', { name: 'Mark paid' });
    expect(buttons).toHaveLength(1);
    await userEvent.click(buttons[0]!);
    await expect.poll(() => screen.getAllByText('$10.00 - paid - issued 2026-03-07 - paid on 2026-03-09')).toHaveLength(2);
    expect(screen.queryByRole('button', { name: 'Mark paid' })).not.toBeInTheDocument();
    expect(requestsTo('POST', `/api/invoices/${uuid(1701)}/pay`)).toHaveLength(1);
  });
});
