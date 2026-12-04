import {
  base, clientParent, describe, expect, it, matterParent, mockList, mockParents, openPage, screen, uuid,
} from './_support';

describe('T18 dates are shown as YYYY-MM-DD', () => {
  it('on deadlines', async () => {
    mockParents();
    mockList('/api/deadlines', () => [
      { ...base(uuid(1501)), matterId: matterParent.ids[0], title: 'File reply', dueDate: '2026-03-07', priority: 'normal' },
    ]);
    await openPage('Deadlines', 'Deadlines');
    expect(await screen.findByText('File reply - due 2026-03-07 - normal priority')).toBeInTheDocument();
    expect(screen.queryByText(/3\/7\/2026/)).not.toBeInTheDocument();
  });

  it('on time entries', async () => {
    mockParents();
    mockList('/api/time-entries', () => [
      { ...base(uuid(1502)), matterId: matterParent.ids[0], minutes: 30, description: 'Draft motion', workedOn: '2026-03-07' },
    ]);
    await openPage('Time entries', 'Time entries');
    expect(await screen.findByText('Draft motion - 30 min on 2026-03-07')).toBeInTheDocument();
    expect(screen.queryByText(/3\/7\/2026/)).not.toBeInTheDocument();
  });

  it('on invoices', async () => {
    mockParents();
    mockList('/api/invoices', () => [
      { ...base(uuid(1503)), clientId: clientParent.ids[0], amountCents: 125050, issuedOn: '2026-04-05', status: 'sent', paidOn: null },
    ]);
    await openPage('Invoices', 'Invoices');
    expect(await screen.findByText('$1250.50 - sent - issued 2026-04-05')).toBeInTheDocument();
    expect(screen.queryByText(/4\/5\/2026/)).not.toBeInTheDocument();
  });
});
