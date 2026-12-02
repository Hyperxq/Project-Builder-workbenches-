import { base, pageSuite, screen, showText, type, uuid } from './_support';

const row = (i: number) => ({ ...base(uuid(300 + i)), name: `Client ${i}`, email: `client${i}@example.test`, phone: null });

pageSuite({
  nav: 'Clients',
  heading: 'Clients',
  path: '/api/clients',
  loading: 'Loading clients...',
  error: 'Could not load clients.',
  row,
  show: (r) => screen.findByText(`${r.name} (${r.email})`),
  labels: ['Name', 'Email', 'Phone'],
  submit: 'Create client',
  fields: async () => {
    await type('Name', 'Brand New');
    await type('Email', 'brand.new@example.test');
    await type('Phone', '555-0101');
  },
  post: () => ({ name: 'Brand New', email: 'brand.new@example.test', phone: '555-0101' }),
  created: () => row(99),
});
void showText;
