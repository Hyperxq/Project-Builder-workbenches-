import { base, clientParent, pageSuite, screen, type, uuid } from './_support';

const row = (i: number, clientId?: string) => ({
  ...base(uuid(1400 + i)),
  clientId,
  name: `Contact ${i}`,
  role: 'Counsel',
  email: `contact${i}@example.test`,
});

pageSuite({
  nav: 'Contacts',
  heading: 'Contacts',
  path: '/api/contacts',
  parent: clientParent,
  error: 'Could not load contacts.',
  row,
  show: (r) => screen.findByText(`${r.name} (${r.role}) - ${r.email}`),
  labels: ['Name', 'Role', 'Email'],
  submit: 'Add contact',
  fields: async () => {
    await type('Name', 'Jane Roe');
    await type('Role', 'Partner');
    await type('Email', 'jane.roe@example.test');
  },
  post: (clientId) => ({ clientId, name: 'Jane Roe', role: 'Partner', email: 'jane.roe@example.test' }),
  created: (clientId) => row(99, clientId),
});
