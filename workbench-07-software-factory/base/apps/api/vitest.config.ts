import { defineConfig } from 'vitest/config';
import { testDatabaseUrl } from './src/test/database-url';

export default defineConfig({
  test: {
    include: ['src/**/*.test.ts'],
    globalSetup: ['./src/test/global-setup.ts'],
    env: { DATABASE_URL: testDatabaseUrl(), LOG_LEVEL: 'silent' },
    fileParallelism: false,
  },
});
