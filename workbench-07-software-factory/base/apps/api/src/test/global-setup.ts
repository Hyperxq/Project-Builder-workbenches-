import { execFileSync } from 'node:child_process';
import knex from 'knex';
import { adminDatabaseUrl, TEST_DATABASE_NAME, testDatabaseUrl } from './database-url';

export default async function setup() {
  const admin = knex({ client: 'pg', connection: adminDatabaseUrl() });
  try {
    await admin.raw(`DROP DATABASE IF EXISTS ${TEST_DATABASE_NAME} WITH (FORCE)`);
    await admin.raw(`CREATE DATABASE ${TEST_DATABASE_NAME}`);
  } finally {
    await admin.destroy();
  }
  execFileSync('pnpm', ['exec', 'tsx', 'src/db/migrate.ts'], {
    env: { ...process.env, DATABASE_URL: testDatabaseUrl() },
    stdio: 'inherit',
  });
}
