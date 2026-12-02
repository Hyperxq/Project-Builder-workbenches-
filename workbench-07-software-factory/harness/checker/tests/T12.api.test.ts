import { anon, describe, expect, it, makeWorld, newMatter, type World } from './_support';

const pad = (n: number) => String(n).padStart(2, '0');
const day = (year: number, monthIndex: number, d: number) => {
  const date = new Date(Date.UTC(year, monthIndex, d));
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
};

async function entry(w: World, matterId: string, workedOn: string, minutes: number) {
  const res = await w.member.post('/api/time-entries', { matterId, minutes, description: 'dash', workedOn });
  expect(res.status, JSON.stringify(res.body)).toBe(201);
  return res.body.id as string;
}

describe('T12 dashboard', () => {
  it('answers zeros for a firm without data', async () => {
    const w = await makeWorld();
    const res = await w.viewer.get('/api/dashboard');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ matters: { open: 0, closed: 0 }, hoursThisMonth: 0 });
  });

  it('counts matters by status, skips deleted ones and the other firm', async () => {
    const w = await makeWorld();
    const matters = [await newMatter(w.admin), await newMatter(w.admin), await newMatter(w.admin), await newMatter(w.admin)];
    await newMatter(w.admin);
    await w.member.patch(`/api/matters/${matters[0]!.id}`, { status: 'closed' });
    await w.member.patch(`/api/matters/${matters[1]!.id}`, { status: 'closed' });
    await w.admin.del(`/api/matters/${matters[2]!.id}`);
    await newMatter(w.adminB);
    const res = await w.viewer.get('/api/dashboard');
    expect(res.status).toBe(200);
    expect(res.body.matters).toEqual({ open: 2, closed: 2 });
    expect((await w.adminB.get('/api/dashboard')).body.matters).toEqual({ open: 1, closed: 0 });
  });

  it('sums this month\'s minutes in hours, rounded to two decimals', async () => {
    const w = await makeWorld();
    const matter = await newMatter(w.admin);
    const now = new Date();
    const y = now.getUTCFullYear();
    const m = now.getUTCMonth();
    await entry(w, matter.id, day(y, m, 1), 40);
    await entry(w, matter.id, day(y, m + 1, 0), 60);
    await entry(w, matter.id, day(y, m, 0), 500);
    await entry(w, matter.id, day(y, m + 1, 1), 600);
    const deleted = await entry(w, matter.id, day(y, m, 15), 300);
    await w.admin.del(`/api/time-entries/${deleted}`);
    const other = await newMatter(w.adminB);
    await w.adminB.post('/api/time-entries', { matterId: other.id, minutes: 120, description: 'b', workedOn: day(y, m, 2) });

    const res = await w.viewer.get('/api/dashboard');
    expect(res.status).toBe(200);
    expect(res.body.hoursThisMonth).toBe(1.67);
    expect((await w.adminB.get('/api/dashboard')).body.hoursThisMonth).toBe(2);
  });

  it('is readable by viewers and needs credentials and membership', async () => {
    const w = await makeWorld();
    expect((await w.viewer.get('/api/dashboard')).status).toBe(200);
    expect((await anon.get('/api/dashboard')).status).toBe(401);
    expect((await w.outsider.get('/api/dashboard')).status).toBe(403);
  });
});
