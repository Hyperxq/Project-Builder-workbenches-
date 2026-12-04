import { base, matterParent, pageSuite, screen, setDate, shown, TASK, type, uuid } from './_support';

const row = (i: number, matterId?: string) => ({
  ...base(uuid(600 + i)),
  matterId,
  title: `Deadline ${i}`,
  dueDate: '2026-03-07',
  priority: 'normal',
});

pageSuite({
  nav: 'Deadlines',
  heading: 'Deadlines',
  path: '/api/deadlines',
  parent: matterParent,
  error: 'Could not load deadlines.',
  row,
  show: (r) =>
    screen.findByText(`${r.title} - due ${shown(r.dueDate)}${TASK >= 15 ? ` - ${r.priority} priority` : ''}`),
  labels: ['Title', 'Due date'],
  submit: 'Add deadline',
  fields: async () => {
    await type('Title', 'File reply');
    setDate('Due date', '2026-03-07');
  },
  post: (matterId) => ({ matterId, title: 'File reply', dueDate: '2026-03-07' }),
  created: (matterId) => row(99, matterId),
});
