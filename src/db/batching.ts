/** A statement waiting to be sent, and how to settle the promise its caller holds. */
interface Pending {
  statement: D1PreparedStatement;
  resolve: (result: D1Result<any>) => void;
  reject: (error: unknown) => void;
}

/** A prepared statement that, when run, joins the next batch instead of making its own request to D1. */
class BatchedStatement {
  constructor(
    readonly inner: D1PreparedStatement,
    private readonly enqueue: (statement: D1PreparedStatement) => Promise<D1Result<any>>
  ) {}

  bind(...values: unknown[]): BatchedStatement {
    return new BatchedStatement(this.inner.bind(...values), this.enqueue);
  }

  all<T>(): Promise<D1Result<T>> {
    return this.enqueue(this.inner);
  }

  run<T>(): Promise<D1Result<T>> {
    return this.enqueue(this.inner);
  }

  async first<T>(column?: string): Promise<T | null> {
    const row = (await this.all<Record<string, unknown>>()).results[0];
    if (!row) return null;
    return (column === undefined ? row : row[column]) as T;
  }
}

/**
 * Wraps a D1 database so that statements started at the same time, such
 * as those in one `Promise.all`, travel in a single request.
 *
 * Every request to D1 uses CPU time, whether or not it waits for others,
 * and the Workers free plan allows very little of it (see CLAUDE.md "CPU
 * time"). Code that needs several independent queries only has to start
 * them together; the functions in `db/` stay unaware of it.
 *
 * Statements in a batch run in the order they were started, as one
 * transaction: if one fails, all of them do. Only the parts of the D1 API
 * this project uses are available: `prepare` (with `bind`, `first`, `all`
 * and `run`) and `batch`.
 */
export function batchingDatabase(db: D1Database): D1Database {
  let pending: Pending[] = [];

  const flush = async (): Promise<void> => {
    const batch = pending;
    pending = [];
    try {
      const results =
        batch.length === 1 ? [await batch[0]!.statement.all()] : await db.batch(batch.map((p) => p.statement));
      batch.forEach((p, i) => p.resolve(results[i]!));
    } catch (err) {
      for (const p of batch) p.reject(err);
    }
  };

  const enqueue = (statement: D1PreparedStatement): Promise<D1Result<any>> =>
    new Promise((resolve, reject) => {
      // A timer rather than a microtask, so that it also gathers
      // statements started a few promise steps apart, as happens between
      // grammY's middleware and the handler it leads to.
      if (pending.length === 0) setTimeout(flush, 0);
      pending.push({ statement, resolve, reject });
    });

  return {
    prepare: (sql: string) => new BatchedStatement(db.prepare(sql), enqueue),
    batch: (statements: BatchedStatement[]) => db.batch(statements.map((s) => s.inner)),
  } as unknown as D1Database;
}
