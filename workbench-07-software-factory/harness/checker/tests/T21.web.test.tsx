import {
  base, describe, expect, it, matterParent, mockList, mockParents, mockWrite, openPage, pageSuite, requestsTo, screen, type, uuid,
  userEvent,
} from './_support';

const row = (i: number, matterId?: string) => ({
  ...base(uuid(1800 + i)),
  matterId,
  title: `Todo ${i}`,
  done: i === 1,
  assigneeId: null,
});

pageSuite({
  nav: 'To-dos',
  heading: 'To-dos',
  path: '/api/todos',
  parent: matterParent,
  error: 'Could not load to-dos.',
  row,
  show: (r) => screen.findByRole('checkbox', { name: r.title }),
  labels: ['Title'],
  submit: 'Add to-do',
  fields: async () => {
    await type('Title', 'Write brief');
  },
  post: (matterId) => ({ matterId, title: 'Write brief' }),
  created: (matterId) => row(99, matterId),
});

describe('To-dos checkboxes', () => {
  it('checks the done ones and saves done when toggled', async () => {
    mockParents();
    mockList('/api/todos', () => [row(1, matterParent.ids[0]), row(2, matterParent.ids[0])]);
    mockWrite('patch', `/api/todos/${uuid(1802)}`, (body) => ({ ...row(2, matterParent.ids[0]), ...body }));
    mockWrite('patch', `/api/todos/${uuid(1801)}`, (body) => ({ ...row(1, matterParent.ids[0]), ...body }));
    await openPage('To-dos', 'To-dos');
    expect(await screen.findByRole('checkbox', { name: 'Todo 1' })).toBeChecked();
    const pending = await screen.findByRole('checkbox', { name: 'Todo 2' });
    expect(pending).not.toBeChecked();
    await userEvent.click(pending);
    await screen.findByRole('checkbox', { name: 'Todo 2' });
    expect(requestsTo('PATCH', `/api/todos/${uuid(1802)}`)[0]!.body).toMatchObject({ done: true });
  });
});
