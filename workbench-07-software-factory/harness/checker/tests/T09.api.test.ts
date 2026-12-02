import { anon, describe, expect, expectInvalid, expectError, it, makeWorld, newMatter, randomId } from './_support';

const HEADER = 'workedOn,minutes,description\r\n';

describe('T09 time entries CSV export', () => {
  it('exports the matter as CSV, oldest day first, with quoting and CRLF', async () => {
    const w = await makeWorld();
    const matter = await newMatter(w.admin);
    const add = (workedOn: string, minutes: number, description: string) =>
      w.member.post('/api/time-entries', { matterId: matter.id, minutes, description, workedOn });
    await add('2026-03-05', 30, 'Draft motion');
    await add('2026-03-01', 15, 'Call, then "email"');
    await add('2026-03-05', 45, 'Second same day');
    await add('2026-03-02', 60, 'Line\nbreak');

    const res = await w.viewer.get(`/api/time-entries/export?matterId=${matter.id}`);
    expect(res.status, res.text).toBe(200);
    expect(res.headers['content-type']).toMatch(/^text\/csv;\s*charset=utf-8$/i);
    expect(res.headers['content-disposition']).toBe(`attachment; filename=time-entries-${matter.id}.csv`);
    expect(res.text).toBe(
      HEADER +
        '2026-03-01,15,"Call, then ""email"""\r\n' +
        '2026-03-02,60,"Line\nbreak"\r\n' +
        '2026-03-05,30,Draft motion\r\n' +
        '2026-03-05,45,Second same day\r\n',
    );
  });

  it('answers just the header for a matter without entries', async () => {
    const w = await makeWorld();
    const matter = await newMatter(w.admin);
    const res = await w.viewer.get(`/api/time-entries/export?matterId=${matter.id}`);
    expect(res.status).toBe(200);
    expect(res.text).toBe(HEADER);
  });

  it('exports every entry, not a single page', async () => {
    const w = await makeWorld();
    const matter = await newMatter(w.admin);
    for (let i = 0; i < 27; i += 1) {
      await w.member.post('/api/time-entries', {
        matterId: matter.id,
        minutes: 1 + i,
        description: `Entry ${i}`,
        workedOn: `2026-01-${String(i + 1).padStart(2, '0')}`,
      });
    }
    const res = await w.viewer.get(`/api/time-entries/export?matterId=${matter.id}`);
    const lines = res.text.split('\r\n');
    expect(lines).toHaveLength(27 + 2);
    expect(lines.at(-1)).toBe('');
    expect(lines[1]).toBe('2026-01-01,1,Entry 0');
    expect(lines[27]).toBe('2026-01-27,27,Entry 26');
  });

  it('validates matterId, hides other firms and needs credentials', async () => {
    const w = await makeWorld();
    const matter = await newMatter(w.admin);
    expectInvalid(await w.viewer.get('/api/time-entries/export'));
    expectInvalid(await w.viewer.get('/api/time-entries/export?matterId=nope'));
    expectError(await w.viewer.get(`/api/time-entries/export?matterId=${randomId()}`), 404, 'not_found', 'Matter not found');
    expectError(await w.adminB.get(`/api/time-entries/export?matterId=${matter.id}`), 404, 'not_found', 'Matter not found');
    expect((await anon.get(`/api/time-entries/export?matterId=${matter.id}`)).status).toBe(401);
    expect((await w.outsider.get(`/api/time-entries/export?matterId=${matter.id}`)).status).toBe(403);
  });
});
