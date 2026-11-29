import { drizzle, NodePgDatabase } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from "@shared/schema";
import {
  DatabaseConfig,
  databaseModeForEnv,
  resolveDatabaseConfig,
  TEST_DATABASE_BLOCKED_MESSAGE,
} from "./database-url";

console.log('Initializing database connection');

const mode = databaseModeForEnv();

/** Stands in for the pool and db under vitest without TEST_DATABASE_URL: importing is fine, using it throws. */
function blockedDatabase<T extends object>(): T {
  return new Proxy({} as T, {
    get(_target, prop) {
      if (prop === "then") return undefined; // not a promise
      throw new Error(TEST_DATABASE_BLOCKED_MESSAGE);
    },
  });
}

export let databaseConfig: DatabaseConfig;
export let pool: Pool;
export let db: NodePgDatabase<typeof schema>;

if (mode.mode === "blocked") {
  databaseConfig = { source: "legacy", connectionString: "" };
  pool = blockedDatabase<Pool>();
  db = blockedDatabase<NodePgDatabase<typeof schema>>();
} else {
  databaseConfig = mode.mode === "test"
    ? { source: "legacy", connectionString: mode.connectionString }
    : resolveDatabaseConfig();
  console.log('Using database source:', mode.mode === "test" ? "test (TEST_DATABASE_URL)" : databaseConfig.source);
  pool = new Pool({
    connectionString: databaseConfig.connectionString,
    ssl: { rejectUnauthorized: false },
  });
  db = drizzle(pool, { schema });
}
