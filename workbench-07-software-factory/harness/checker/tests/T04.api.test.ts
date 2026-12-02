import { crudSuite, describe, expect, idsOf, it, makeWorld, newMatter } from './_support';

const long = (n: number) => 'x'.repeat(n);

crudSuite({
  task: 'T04',
  name: 'documents',
  entity: 'Document',
  path: '/api/documents',
  parent: { key: 'matterId', entity: 'Matter', kind: 'matter' },
  make: (i) => ({ title: `Document ${i}`, url: `https://example.test/docs/${i}` }),
  invalidCreate: [
    { title: '' },
    { title: '   ' },
    { title: undefined },
    { title: long(201) },
    { url: undefined },
    { url: 'not a url' },
    { url: 'ftp://example.test/file' },
    { url: 'javascript:alert(1)' },
    { url: `https://example.test/${long(1990)}` },
  ],
  patch: { title: 'Renamed document', url: 'http://example.test/new' },
  invalidPatch: [{}, { title: '' }, { url: 'ftp://example.test/x' }],
});

describe('T04 documents details', () => {
  it('lists newest first and accepts the limits', async () => {
    const w = await makeWorld();
    const matter = await newMatter(w.admin);
    const ids: string[] = [];
    for (const i of [1, 2, 3]) {
      const res = await w.member.post('/api/documents', { matterId: matter.id, title: `D${i}`, url: `https://example.test/${i}` });
      ids.push(res.body.id);
    }
    expect(idsOf(await w.viewer.get(`/api/documents?matterId=${matter.id}`))).toEqual([...ids].reverse());
    const edge = await w.member.post('/api/documents', {
      matterId: matter.id,
      title: long(200),
      url: `https://example.test/${long(1979)}`,
    });
    expect(edge.status, JSON.stringify(edge.body)).toBe(201);
  });

  it('keeps documents of different matters apart', async () => {
    const w = await makeWorld();
    const [m1, m2] = [await newMatter(w.admin), await newMatter(w.admin)];
    const d = await w.member.post('/api/documents', { matterId: m1.id, title: 'Only m1', url: 'https://example.test/1' });
    expect(idsOf(await w.viewer.get(`/api/documents?matterId=${m1.id}`))).toEqual([d.body.id]);
    expect(idsOf(await w.viewer.get(`/api/documents?matterId=${m2.id}`))).toEqual([]);
    expect(d.body).toMatchObject({ matterId: m1.id });
    expect(Object.keys(d.body)).toEqual(expect.arrayContaining(['id', 'matterId', 'title', 'url', 'createdAt', 'updatedAt']));
  });
});
