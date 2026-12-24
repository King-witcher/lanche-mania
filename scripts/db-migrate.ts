/**
 * Minimal migration runner (no ORM, no external tool).
 *
 * - Migrations are plain .sql files owned by each module:
 *     src/modules/<module>/infrastructure/migrations/<YYYYMMDDHHMM>__<module>__<what>.sql
 * - All files are applied in global filename order, so the timestamp prefix
 *   decides ordering across modules (foreign keys between schemas).
 * - All pending files run in one transaction and are recorded in
 *   public.schema_migrations with a checksum: in production the old code is
 *   still serving, so it must never see half of a release, nor be left with it.
 * - An applied migration must never change: a checksum mismatch aborts.
 *   Fix mistakes with a new migration.
 *
 * Usage: npm run db:migrate            apply pending migrations
 *        npm run db:migrate -- --status list applied / pending
 */
import { createHash } from "node:crypto";
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import postgres from "postgres";

const MODULES_DIR = path.join(process.cwd(), "src", "modules");
const FILE_PATTERN = /^\d{12}__[a-z0-9_]+__[a-z0-9_]+\.sql$/;

type MigrationFile = { id: string; filePath: string; checksum: string; body: string };

async function findMigrationFiles(): Promise<MigrationFile[]> {
  const modules = await readdir(MODULES_DIR, { withFileTypes: true });
  const files: MigrationFile[] = [];

  for (const mod of modules.filter((d) => d.isDirectory())) {
    const dir = path.join(MODULES_DIR, mod.name, "infrastructure", "migrations");
    const names = await readdir(dir).catch(() => [] as string[]);
    for (const name of names.filter((n) => n.endsWith(".sql"))) {
      if (!FILE_PATTERN.test(name)) {
        throw new Error(`Invalid migration file name: ${mod.name}/${name}`);
      }
      const filePath = path.join(dir, name);
      const body = await readFile(filePath, "utf8");
      const checksum = createHash("sha256").update(body).digest("hex");
      files.push({ id: name.replace(/\.sql$/, ""), filePath, checksum, body });
    }
  }

  const ids = new Set<string>();
  for (const file of files) {
    if (ids.has(file.id)) throw new Error(`Duplicated migration id: ${file.id}`);
    ids.add(file.id);
  }
  return files.sort((a, b) => a.id.localeCompare(b.id));
}

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set (see .env.example)");
  const sql = postgres(url, { max: 1, onnotice: () => {} });
  const statusOnly = process.argv.includes("--status");

  try {
    await sql`
      create table if not exists public.schema_migrations (
        id          text primary key,
        checksum    text not null,
        applied_at  timestamptz not null default now()
      )`;

    const applied = new Map(
      (await sql<{ id: string; checksum: string }[]>`
        select id, checksum from public.schema_migrations`).map((r) => [r.id, r.checksum]),
    );

    const files = await findMigrationFiles();
    for (const file of files) {
      const appliedChecksum = applied.get(file.id);
      if (appliedChecksum && appliedChecksum !== file.checksum) {
        throw new Error(
          `Migration ${file.id} was changed after being applied. Create a new migration instead.`,
        );
      }
    }

    const pending = files.filter((f) => !applied.has(f.id));
    if (statusOnly) {
      for (const f of files) console.log(`${applied.has(f.id) ? "applied" : "PENDING"}  ${f.id}`);
      return;
    }

    await sql.begin(async (tx) => {
      for (const file of pending) {
        await tx.unsafe(file.body).catch((error) => {
          throw new Error(`Migration ${file.id} failed, so none was applied: ${error.message}`);
        });
        await tx`insert into public.schema_migrations (id, checksum) values (${file.id}, ${file.checksum})`;
      }
    });
    for (const file of pending) console.log(`applied  ${file.id}`);
    console.log(pending.length ? `${pending.length} migration(s) applied.` : "Database is up to date.");
  } finally {
    await sql.end();
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
