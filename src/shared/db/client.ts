import "server-only";
import postgres from "postgres";

/**
 * A handle that can run queries: the pool itself or an open transaction.
 * Repositories accept `Db` so the same code runs inside or outside a
 * transaction.
 */
export type Db = postgres.Sql | postgres.TransactionSql;

export function createSql(url = process.env.DATABASE_URL): postgres.Sql {
  if (!url) throw new Error("DATABASE_URL is not set");
  return postgres(url, {
    max: 10,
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
