import {
  anon,
  audited,
  describe,
  expect,
  expectError,
  expectInvalid,
  it,
  itemsOf,
  loggedNoPii,
  makeWorld,
  newMatter,
  randomId,
  trackPii,
  type Api,
} from './_support';

const long = (n: number, tail = '') => 'x'.repeat(n - tail.length) + tail;
const body = (matterId: string, over: Record<string, unknown> = {}) => ({
  matterId,
  name: 'Quartz Pii Party',
  role: 'witness',
  email: 'quartz.pii.party@pii-example.test',
  phone: '+1-555-0100',
  ...over,
});

async function setup() {
  const w = await makeWorld();
  const matter = await newMatter(w.admin);
  const created = await w.member.post('/api/parties', body(matter.id));
  expect(created.status, JSON.stringify(created.body)).toBe(201);
  return { w, matter, party: created.body, path: `/api/parties/${created.body.id}` };
}
const listOf = async (api: Api, matterId: string) => itemsOf((await api.get(`/api/parties?matterId=${matterId}`)).body);

describe('T05 editing parties', () => {
  it('needs credentials, a member of the firm and permission to edit', async () => {
    const { w, party, path } = await setup();
    expect((await anon.patch(path, { name: 'Nope' })).status).toBe(401);
    expect((await w.outsider.patch(path, { name: 'Nope' })).status).toBe(403);
    expect((await w.viewer.patch(path, { name: 'Nope' })).status).toBe(403);
    expect((await w.member.patch(path, { name: 'Member Edit' })).status).toBe(200);
    expect((await w.admin.patch(path, { name: 'Admin Edit' })).status).toBe(200);
    expect((await w.viewer.get(`/api/parties?matterId=${party.matterId}`)).status).toBe(200);
  });

  it('changes one field at a time, keeps the others and answers the party', async () => {
    const { w, matter, party, path } = await setup();
    const edits: Record<string, unknown>[] = [
      { name: 'Renamed Party' },
      { role: 'counsel' },
      { email: 'renamed.party@example.test' },
      { phone: '+1-555-0199' },
    ];
    let expected: Record<string, unknown> = { name: party.name, role: party.role, email: party.email, phone: party.phone };
    for (const edit of edits) {
      const res = await w.member.patch(path, edit);
      expect(res.status, JSON.stringify(res.body)).toBe(200);
      expected = { ...expected, ...edit };
      expect(res.body).toMatchObject({ id: party.id, matterId: matter.id, ...expected });
      expect(typeof res.body.createdAt).toBe('string');
    }
    const listed = (await listOf(w.viewer, matter.id)).find((p: any) => p.id === party.id);
    expect(listed).toMatchObject({ matterId: matter.id, ...expected });
  });

  it('clears the phone with null and trims the text', async () => {
    const { w, path } = await setup();
    const cleared = await w.member.patch(path, { phone: null });
    expect(cleared.status).toBe(200);
    expect(cleared.body.phone).toBeNull();
    const trimmed = await w.member.patch(path, { name: '  Padded Name  ' });
    expect(trimmed.body.name).toBe('Padded Name');
  });

  it('accepts the limits of every field', async () => {
    const { w, path } = await setup();
    const res = await w.member.patch(path, {
      name: long(200),
      role: 'other',
      email: `${'a'.repeat(187)}@example.test`,
      phone: long(50),
    });
    expect(res.status, JSON.stringify(res.body)).toBe(200);
  });

  it('rejects invalid edits and changes nothing', async () => {
    const { w, matter, party, path } = await setup();
    const bad: Record<string, unknown>[] = [
      {},
      { name: '' },
      { name: '   ' },
      { name: long(201) },
      { name: 5 },
      { role: 'boss' },
      { role: '' },
      { email: 'nope' },
      { email: `${'a'.repeat(200)}@example.test` },
      { phone: '' },
      { phone: '   ' },
      { phone: long(51) },
    ];
    for (const edit of bad) expectInvalid(await w.member.patch(path, edit));
    const [kept] = await listOf(w.viewer, matter.id);
    expect(kept).toMatchObject({ id: party.id, name: party.name, role: party.role, email: party.email, phone: party.phone });
  });

  it('answers 404 for an unknown party and for one of another firm', async () => {
    const { w, path } = await setup();
    expectError(await w.member.patch(`/api/parties/${randomId()}`, { name: 'Z' }), 404, 'not_found', 'Party not found');
    expectError(await w.adminB.patch(path, { name: 'Z' }), 404, 'not_found', 'Party not found');
    expectInvalid(await w.member.patch('/api/parties/not-a-uuid', { name: 'Z' }));
  });

  it('never moves a party to another matter', async () => {
    const { w, matter, party, path } = await setup();
    const other = await newMatter(w.admin);
    const res = await w.member.patch(path, { name: 'Stays Here', matterId: other.id });
    if (res.status === 200) expect(res.body.matterId).toBe(matter.id);
    else expect([400, 404]).toContain(res.status);
    expect((await listOf(w.viewer, other.id)).map((p: any) => p.id)).not.toContain(party.id);
  });

  it('records the edit and keeps personal data out of the logs', async () => {
    const { w, party, path } = await setup();
    const pii = ['Quartz Pii Edited', 'quartz.pii.edited@pii-example.test', '+1-555-0177'];
    trackPii(...pii);
    const res = await audited('PATCH /api/parties/:id', 'update', party.id, () =>
      loggedNoPii('PATCH /api/parties/:id', pii, () =>
        w.member.patch(path, { name: pii[0], email: pii[1], phone: pii[2] }),
      ),
    );
    expect(res.status).toBe(200);
  });
});
