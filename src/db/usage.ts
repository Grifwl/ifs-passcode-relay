import type { DatabaseUsage } from "../domain/usage.js";

/**
 * A prepared statement that adds the rows it reads and writes to a shared
 * counter. Behaves like the statement it wraps, except that `first()` runs
 * as `all()`: D1 only reports usage for the latter, and both scan the same
 * rows.
 */
class CountingStatement {
  constructor(
    readonly inner: D1PreparedStatement,
    private readonly usage: DatabaseUsage
  ) {}

  bind(...values: unknown[]): CountingStatement {
    return new CountingStatement(this.inner.bind(...values), this.usage);
  }

  async all<T>(): Promise<D1Result<T>> {
    return count(await this.inner.all<T>(), this.usage);
  }

  async run<T>(): Promise<D1Result<T>> {
    return count(await this.inner.run<T>(), this.usage);
  }

  async first<T>(column?: string): Promise<T | null> {
    const row = (await this.all<Record<string, unknown>>()).results[0];
    if (!row) return null;
    return (column === undefined ? row : row[column]) as T;
  }
}

/** Adds one result's usage to the counter and returns the result unchanged. */
function count<T>(result: D1Result<T>, usage: DatabaseUsage): D1Result<T> {
  usage.rowsRead += result.meta.rows_read ?? 0;
  usage.rowsWritten += result.meta.rows_written ?? 0;
  return result;
}

/**
 * Wraps a D1 database so that everything read or written through it is
 * added to `usage`. Only the parts of the D1 API this project uses are
 * available: `prepare` (with `bind`, `first`, `all` and `run`) and `batch`.
 */
export function countingDatabase(db: D1Database, usage: DatabaseUsage): D1Database {
  return {
    prepare: (sql: string) => new CountingStatement(db.prepare(sql), usage),
    batch: async (statements: CountingStatement[]) =>
      (await db.batch(statements.map((s) => s.inner))).map((result) => count(result, usage)),
  } as unknown as D1Database;
}

/**
 * Adds one request's usage to the given UTC day and returns that day's
 * totals. The row this statement itself reads and writes is included.
 */
export async function addDailyUsage(
  db: D1Database,
  day: string,
  usage: DatabaseUsage
): Promise<DatabaseUsage & { alerted: boolean }> {
  const row = await db
    .prepare(
      `INSERT INTO daily_usage (day, rows_read, rows_written) VALUES (?, ?, ?)
       ON CONFLICT (day) DO UPDATE SET
         rows_read = rows_read + excluded.rows_read,
         rows_written = rows_written + excluded.rows_written
       RETURNING rows_read, rows_written, alerted`
    )
    .bind(day, usage.rowsRead + 1, usage.rowsWritten + 1)
    .first<{ rows_read: number; rows_written: number; alerted: number }>();
  return { rowsRead: row!.rows_read, rowsWritten: row!.rows_written, alerted: row!.alerted === 1 };
}

/**
 * Marks a day's alert as sent. Returns false if it already was, so that
 * of several simultaneous requests only one sends it.
 */
export async function markUsageAlerted(db: D1Database, day: string): Promise<boolean> {
  const result = await db.prepare("UPDATE daily_usage SET alerted = 1 WHERE day = ? AND alerted = 0").bind(day).run();
  return result.meta.changes > 0;
}
