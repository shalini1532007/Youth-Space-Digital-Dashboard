import fs from 'node:fs';
import path from 'node:path';
import { PGlite } from '@electric-sql/pglite';
import { drizzle as drizzlePglite, type PgliteDatabase } from 'drizzle-orm/pglite';
import { drizzle as drizzlePg } from 'drizzle-orm/node-postgres';
import type { PgDatabase, PgQueryResultHKT } from 'drizzle-orm/pg-core';
import { Pool } from 'pg';
import * as schema from './schema';
import { INITIAL_MIGRATION_SQL } from './sql-migrations';
import { seedInitialData } from './seed-data';

export type AppDatabase = PgDatabase<PgQueryResultHKT, typeof schema>;

type DbState = {
  db: AppDatabase;
  initialized: boolean;
  initPromise: Promise<AppDatabase> | null;
  pgliteClient?: PGlite;
  pgPool?: Pool;
};

const globalForDb = globalThis as unknown as {
  __youthSpaceDbState?: DbState;
};

function getState(): DbState {
  if (!globalForDb.__youthSpaceDbState) {
    globalForDb.__youthSpaceDbState = {
      db: undefined as unknown as AppDatabase,
      initialized: false,
      initPromise: null,
    };
  }
  return globalForDb.__youthSpaceDbState;
}

async function runSqlStatements(execFn: (sql: string) => Promise<unknown>) {
  const statements = INITIAL_MIGRATION_SQL.split(';')
    .map((s) => s.trim())
    .filter(Boolean);
  for (const stmt of statements) {
    await execFn(stmt);
  }
}

export async function getDb(): Promise<AppDatabase> {
  const state = getState();
  if (state.initialized && state.db) {
    return state.db;
  }
  if (state.initPromise) {
    return state.initPromise;
  }

  state.initPromise = (async () => {
    const databaseUrl = process.env.DATABASE_URL?.trim();

    if (databaseUrl && (databaseUrl.startsWith('postgres://') || databaseUrl.startsWith('postgresql://'))) {
      const pool = new Pool({ connectionString: databaseUrl });
      const db = drizzlePg(pool, { schema }) as unknown as AppDatabase;
      await runSqlStatements((sql) => pool.query(sql));
      state.pgPool = pool;
      state.db = db;
    } else {
      const dataDir = process.env.PGLITE_DATA_DIR?.trim() || path.join(process.cwd(), 'data', 'pgdata');
      fs.mkdirSync(dataDir, { recursive: true });
      const client = new PGlite(dataDir);
      await client.waitReady;
      await client.exec(INITIAL_MIGRATION_SQL);
      const db = drizzlePglite(client, { schema }) as unknown as AppDatabase;
      state.pgliteClient = client;
      state.db = db;
    }

    if (process.env.AUTO_SEED_SAMPLE_DATA !== 'false') {
      await seedInitialData(state.db);
    }

    state.initialized = true;
    return state.db;
  })();

  return state.initPromise;
}

export async function createInMemoryTestDb(): Promise<{
  db: PgliteDatabase<typeof schema>;
  client: PGlite;
}> {
  const client = new PGlite();
  await client.waitReady;
  await client.exec(INITIAL_MIGRATION_SQL);
  const db = drizzlePglite(client, { schema });
  return { db, client };
}
