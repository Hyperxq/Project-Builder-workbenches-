// Dev session matching the API seed (Alice, admin of Acme Legal).
export const session = {
  userId: '00000000-0000-4000-8000-000000000a01',
  tenantId: '00000000-0000-4000-8000-0000000000a1',
};

export const authHeaders = () => ({
  Authorization: `Bearer dev:${session.userId}`,
  'X-Tenant-Id': session.tenantId,
});
