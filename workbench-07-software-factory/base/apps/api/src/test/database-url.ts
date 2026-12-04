export const TEST_DATABASE_NAME = 'wb07_test';
const DEFAULT_URL = 'postgres://postgres:pg@localhost:5432/postgres';

export function adminDatabaseUrl(): string {
  return process.env.DATABASE_URL ?? DEFAULT_URL;
}

export function testDatabaseUrl(): string {
  const url = new URL(adminDatabaseUrl());
  url.pathname = `/${TEST_DATABASE_NAME}`;
  return url.toString();
}
