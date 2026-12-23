import "server-only";
import postgres from "postgres";

/**
 * A handle that can run queries: the pool itself or an open transaction.
 * Repositories accept `Db` so the same code runs inside or outside a
 * transaction.
 */
export type Db = postgres.Sql | postgres.TransactionSql;

// Vercel runs several instances at once and Supabase's session pooler has few
// slots: each instance takes little and gives it back when idle. The wait is longer
// than the 15 s between syncs of an open game: a new connection starts cold,
// and in it the first run of each query costs one more round trip.
const POOL_LIMITS = process.env.VERCEL ? { max: 3, idle_timeout: 30 } : { max: 10 };

export function createSql(url = process.env.DATABASE_URL): postgres.Sql {
  if (!url) throw new Error("DATABASE_URL is not set");
  return postgres(url, {
    ...POOL_LIMITS,
    // snake_case columns <-> camelCase fields, both directions.
    transform: postgres.camel,
    onnotice: () => {},
  });
}

// Reuse one pool across Next.js hot reloads in development.
const globalForDb = globalThis as unknown as { __sql?: postgres.Sql };

export const sql: postgres.Sql = globalForDb.__sql ?? createSql();
if (process.env.NODE_ENV !== "production") globalForDb.__sql = sql;

/** Runs `work` in one transaction; any thrown error rolls everything back. */
export function withTransaction<T>(
  work: (tx: postgres.TransactionSql) => Promise<T>,
): Promise<T> {
  return sql.begin((tx) => work(tx)) as Promise<T>;
}

const ROLLBACK = Symbol("rollback");

/**
 * Runs `work` in a transaction that is ALWAYS rolled back, and returns its
 * result. For reads that need to run the real write path to see the truth
 * (e.g. simulating a neighbor's café up to now) without saving anything.
 */
export async function withRollback<T>(work: (tx: postgres.TransactionSql) => Promise<T>): Promise<T> {
  let result: { value: T } | null = null;
  try {
    await sql.begin(async (tx) => {
      result = { value: await work(tx) };
      throw ROLLBACK;
    });
  } catch (error) {
    if (error !== ROLLBACK) throw error;
  }
  return (result as { value: T } | null)!.value;
}
