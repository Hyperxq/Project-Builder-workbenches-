import {
  base, describe, expect, it, matterParent, mockList, mockParents, mockWrite, openPage, requestsTo, screen, setDate, shown, type,
  uuid, userEvent, within,
} from './_support';

const rows = [
  { ...base(uuid(1301)), matterId: matterParent.ids[0], title: 'Alpha', dueDate: '2026-03-07', priority: 'low' },
  { ...base(uuid(1302)), matterId: matterParent.ids[0], title: 'Beta', dueDate: '2026-04-09', priority: 'high' },
];
const line = (r: (typeof rows)[number]) => `${r.title} - due ${shown(r.dueDate)} - ${r.priority} priority`;
const order = () => screen.getAllByRole('listitem').map((li) => li.textContent);

function setup() {
  mockParents();
  mockList('/api/deadlines', (params) => (params.get('sort') === 'priority' ? [rows[1], rows[0]] : rows));
  mockWrite('post', '/api/deadlines', (body) => ({ ...base(uuid(1399)), ...body }), 201);
}

describe('T13 deadline priority and sorting', () => {
  it('shows the priority in each line', async () => {
    setup();
    await openPage('Deadlines', 'Deadlines');
    expect(await screen.findByText(line(rows[0]!))).toBeInTheDocument();
    expect(await screen.findByText(line(rows[1]!))).toBeInTheDocument();
  });

  it('has a Sort by select that reorders the list', async () => {
    setup();
    await openPage('Deadlines', 'Deadlines');
    const sort = screen.getByLabelText('Sort by') as HTMLSelectElement;
    expect(within(sort).getAllByRole('option').map((o) => o.textContent)).toEqual(['Due date', 'Priority']);
    expect(sort.selectedOptions[0]!.textContent).toBe('Due date');
    await screen.findByText(line(rows[0]!));
    expect(order()).toEqual([line(rows[0]!), line(rows[1]!)]);
    expect([null, 'dueDate']).toContain(requestsTo('GET', '/api/deadlines').at(-1)!.params.get('sort'));
    await userEvent.selectOptions(sort, 'Priority');
    await screen.findByText(line(rows[1]!));
    await expect.poll(order).toEqual([line(rows[1]!), line(rows[0]!)]);
    expect(requestsTo('GET', '/api/deadlines').at(-1)!.params.get('sort')).toBe('priority');
  });

  it('has a Priority select in the form, normal by default', async () => {
    setup();
    await openPage('Deadlines', 'Deadlines');
    const priority = screen.getByLabelText('Priority') as HTMLSelectElement;
    expect(within(priority).getAllByRole('option').map((o) => o.textContent)).toEqual(['low', 'normal', 'high']);
    expect(priority.value).toBe('normal');
    await within(screen.getByLabelText('Matter') as HTMLSelectElement).findByRole('option', { name: 'Matter A' });
    await type('Title', 'Plain');
    setDate('Due date', '2026-05-01');
    await userEvent.click(screen.getByRole('button', { name: 'Add deadline' }));
    await expect.poll(() => requestsTo('POST', '/api/deadlines').length).toBe(1);
    expect(requestsTo('POST', '/api/deadlines')[0]!.body).toMatchObject({ title: 'Plain', priority: 'normal' });
    await userEvent.selectOptions(priority, 'high');
    await type('Title', 'Urgent');
    setDate('Due date', '2026-05-02');
    await userEvent.click(screen.getByRole('button', { name: 'Add deadline' }));
    await expect.poll(() => requestsTo('POST', '/api/deadlines').length).toBe(2);
    expect(requestsTo('POST', '/api/deadlines')[1]!.body).toMatchObject({ title: 'Urgent', priority: 'high' });
  });
});
