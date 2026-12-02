import { db } from './knex';

await db.migrate.latest();
await db.destroy();
