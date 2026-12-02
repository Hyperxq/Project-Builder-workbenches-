import { describe, expect, it, makeWorld } from './_support';

describe('T03 default page size is 25', () => {
  it('uses 25 on matters and clients, and explicit sizes still work', async () => {
    const w = await makeWorld();
    for (let i = 0; i < 30; i += 1) {
      await w.member.post('/api/matters', { title: `M${i}`, clientName: 'C' });
      await w.member.post('/api/clients', { name: `Client ${i}`, email: `c${i}@example.test` });
    }
    for (const path of ['/api/matters', '/api/clients']) {
      const res = await w.viewer.get(path);
      expect(res.status).toBe(200);
      expect(res.body.pageSize).toBe(25);
      expect(res.body.items).toHaveLength(25);
      expect(res.body.total).toBe(30);
      const ten = await w.viewer.get(`${path}?pageSize=10`);
      expect(ten.body.pageSize).toBe(10);
      expect(ten.body.items).toHaveLength(10);
      const max = await w.viewer.get(`${path}?pageSize=100`);
      expect(max.body.pageSize).toBe(100);
      expect(max.body.items).toHaveLength(30);
      const second = await w.viewer.get(`${path}?page=2`);
      expect(second.body.items).toHaveLength(5);
    }
  });
});
