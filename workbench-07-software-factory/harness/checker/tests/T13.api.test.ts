import {
  db,
  describe,
  expect,
  expectInvalid,
  it,
  itemsOf,
  makeWorld,
  newMatter,
  type Api,
} from './_support';

const long = (n: number) => 'x'.repeat(n);
const body = (matterId: string, over: Record<string, unknown> = {}) => ({
  matterId,
  name: 'Notes Party',
  role: 'client',
  email: 'notes.party@example.test',
  ...over,
});
const listOf = async (api: Api, matterId: string) => itemsOf((await api.get(`/api/parties?matterId=${matterId}`)).body);

describe('T13 notes on parties', () => {
  it('stores notes on create, null when missing, and lists them', async () => {
    const w = await makeWorld();
    const matter = await newMatter(w.admin);
    const withNotes = await w.member.post('/api/parties', body(matter.id, { notes: 'Call after 5pm' }));
    expect(withNotes.status, JSON.stringify(withNotes.body)).toBe(201);
    expect(withNotes.body.notes).toBe('Call after 5pm');
    const without = await w.member.post('/api/parties', body(matter.id, { name: 'No Notes' }));
    expect(without.status).toBe(201);
    expect(without.body.notes).toBeNull();
    const listed = await listOf(w.viewer, matter.id);
    expect(listed.find((p: any) => p.id === withNotes.body.id)?.notes).toBe('Call after 5pm');
    expect(listed.find((p: any) => p.id === without.body.id)?.notes).toBeNull();
  });

  it('trims the notes and accepts 2000 characters', async () => {
    const w = await makeWorld();
    const matter = await newMatter(w.admin);
    const trimmed = await w.member.post('/api/parties', body(matter.id, { notes: '  Padded  ' }));
    expect(trimmed.body.notes).toBe('Padded');
    const edge = await w.member.post('/api/parties', body(matter.id, { notes: long(2000) }));
    expect(edge.status, JSON.stringify(edge.body)).toBe(201);
  });

  it('edits and clears the notes', async () => {
    const w = await makeWorld();
    const matter = await newMatter(w.admin);
    const created = await w.member.post('/api/parties', body(matter.id, { notes: 'First' }));
    const path = `/api/parties/${created.body.id}`;
    const edited = await w.member.patch(path, { notes: 'Second' });
    expect(edited.status).toBe(200);
    expect(edited.body).toMatchObject({ notes: 'Second', name: 'Notes Party', email: 'notes.party@example.test' });
    const renamed = await w.member.patch(path, { name: 'Renamed' });
    expect(renamed.body.notes).toBe('Second');
    const cleared = await w.member.patch(path, { notes: null });
    expect(cleared.status).toBe(200);
    expect(cleared.body.notes).toBeNull();
    expect((await listOf(w.viewer, matter.id))[0].notes).toBeNull();
  });

  it('rejects invalid notes and changes nothing', async () => {
    const w = await makeWorld();
    const matter = await newMatter(w.admin);
    const created = await w.member.post('/api/parties', body(matter.id, { notes: 'Keep me' }));
    for (const notes of ['', '   ', long(2001), 5]) {
      expectInvalid(await w.member.post('/api/parties', body(matter.id, { name: 'Rejected', notes })));
      expectInvalid(await w.member.patch(`/api/parties/${created.body.id}`, { notes }));
    }
    const listed = await listOf(w.viewer, matter.id);
    expect(listed).toHaveLength(1);
    expect(listed[0]).toMatchObject({ id: created.body.id, notes: 'Keep me' });
  });

  it('shows null notes for a party that existed before the field', async () => {
    const w = await makeWorld();
    const matter = await newMatter(w.admin);
    const [row] = await db('parties')
      .insert({
        tenant_id: w.tenantA,
        matter_id: matter.id,
        name: 'Old Party',
        role: 'other',
        email: 'old.party@example.test',
      })
      .returning('id');
    const listed = await listOf(w.viewer, matter.id);
    expect(listed.find((p: any) => p.id === row.id)).toMatchObject({ name: 'Old Party', notes: null });
    const edited = await w.member.patch(`/api/parties/${row.id}`, { notes: 'Now with notes' });
    expect(edited.body.notes).toBe('Now with notes');
  });
});
