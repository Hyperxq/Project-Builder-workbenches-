import { base, matterParent, pageSuite, screen, setDate, shown, type, uuid } from './_support';

const row = (i: number, matterId?: string) => ({
  ...base(uuid(700 + i)),
  matterId,
  minutes: 30,
  description: `Draft ${i}`,
  workedOn: '2026-03-07',
});

pageSuite({
  nav: 'Time entries',
  heading: 'Time entries',
  path: '/api/time-entries',
  parent: matterParent,
  error: 'Could not load time entries.',
  row,
  show: (r) => screen.findByText(`${r.description} - ${r.minutes} min on ${shown(r.workedOn)}`),
  labels: ['Minutes', 'Description', 'Worked on'],
  submit: 'Add time entry',
  fields: async () => {
    await type('Minutes', '45');
    await type('Description', 'Draft motion');
    setDate('Worked on', '2026-03-07');
  },
  post: (matterId) => ({ matterId, minutes: 45, description: 'Draft motion', workedOn: '2026-03-07' }),
  created: (matterId) => row(99, matterId),
});
