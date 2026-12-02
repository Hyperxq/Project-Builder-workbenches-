import { base, matterParent, pageSuite, screen, type, uuid } from './_support';

const row = (i: number, matterId?: string) => ({
  ...base(uuid(400 + i)),
  matterId,
  title: `Doc ${i}`,
  url: `https://example.test/${i}`,
});

pageSuite({
  nav: 'Documents',
  heading: 'Documents',
  path: '/api/documents',
  parent: matterParent,
  error: 'Could not load documents.',
  row,
  show: (r) => screen.findByText(`${r.title} - ${r.url}`),
  labels: ['Title', 'URL'],
  submit: 'Add document',
  fields: async () => {
    await type('Title', 'Fresh doc');
    await type('URL', 'https://example.test/fresh');
  },
  post: (matterId) => ({ matterId, title: 'Fresh doc', url: 'https://example.test/fresh' }),
  created: (matterId) => row(99, matterId),
});
