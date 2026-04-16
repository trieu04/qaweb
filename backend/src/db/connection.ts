import { mkdirSync, readdirSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { DatabaseSync } from "node:sqlite";

let database: DatabaseSync | undefined;

const migrationsDirectory = fileURLToPath(new URL("./migrations", import.meta.url));

function getDatabasePath() {
  const configuredPath = process.env.DATABASE_URL ?? "./data/bookflow.db";

  if (configuredPath === ":memory:") {
    return configuredPath;
  }

  const absolutePath = resolve(process.cwd(), configuredPath);

  mkdirSync(dirname(absolutePath), { recursive: true });

  return absolutePath;
}

function runMigrations(db: DatabaseSync) {
  db.exec(`CREATE TABLE IF NOT EXISTS schema_migrations (file_name TEXT PRIMARY KEY, applied_at TEXT NOT NULL)`);

  const migrationFiles = readdirSync(migrationsDirectory)
    .filter((fileName) => fileName.endsWith(".sql"))
    .sort((left, right) => left.localeCompare(right));

  const appliedMigrations = new Set(
    (
      db.prepare(`SELECT file_name FROM schema_migrations ORDER BY file_name ASC`).all() as Array<{ file_name: string }>
    ).map((row) => row.file_name)
  );

  for (const fileName of migrationFiles) {
    if (appliedMigrations.has(fileName)) {
      continue;
    }

    const sql = readFileSync(resolve(migrationsDirectory, fileName), "utf8");
    db.exec(sql);
    db.prepare(`INSERT INTO schema_migrations (file_name, applied_at) VALUES (?, ?)`)
      .run(fileName, new Date().toISOString());
  }
}

export function getDatabase() {
  if (!database) {
    database = new DatabaseSync(getDatabasePath());
    database.exec("PRAGMA foreign_keys = ON;");
    runMigrations(database);
  }

  return database;
}

export function resetDatabase() {
  if (database) {
    database.close();
    database = undefined;
  }
}

export function withTransaction<T>(work: (db: DatabaseSync) => T): T {
  const db = getDatabase();

  db.exec("BEGIN IMMEDIATE;");

  try {
    const result = work(db);
    db.exec("COMMIT;");
    return result;
  } catch (error) {
    db.exec("ROLLBACK;");
    throw error;
  }
}
