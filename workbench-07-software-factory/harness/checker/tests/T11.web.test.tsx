import { base, matterParent, pageSuite, screen, type, uuid } from './_support';

const row = (i: number, matterId?: string) => ({ ...base(uuid(1100 + i)), matterId, body: `Note ${i}` });

pageSuite({
  nav: 'Notes',
  heading: 'Notes',
  path: '/api/notes',
  parent: matterParent,
  error: 'Could not load notes.',
  row,
  show: (r) => screen.findByText(r.body),
  labels: ['Note'],
  submit: 'Add note',
  fields: async () => {
    await type('Note', 'Remember this');
  },
  post: (matterId) => ({ matterId, body: 'Remember this' }),
  created: (matterId) => row(99, matterId),
});
