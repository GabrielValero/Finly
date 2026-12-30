/** Sustituto mínimo de `expo-sqlite` sobre node:sqlite, para ejecutar el driver real de Drizzle en tests. */
import { DatabaseSync, type StatementSync } from 'node:sqlite';

type Param = string | number | null | Uint8Array | bigint;

class Result {
  constructor(
    private readonly rows: unknown[],
    readonly changes: number,
    readonly lastInsertRowId: number,
  ) {}
  getAllSync() { return this.rows; }
  getFirstSync() { return this.rows[0] ?? null; }
  resetSync() {}
}

class Statement {
  constructor(
    private readonly db: DatabaseSync,
    private readonly sql: string,
    private readonly st: StatementSync,
  ) {}
  private isQuery() { return this.st.columns().length > 0; }
  private queryStatement() {
    return /^\s*(select|with)\b/i.test(this.sql) ? this.db.prepare(`SELECT * FROM (${this.sql}) AS expo_result`) : this.st;
  }
  executeSync(params: Param[] = []) {
    if (this.isQuery()) return new Result(this.queryStatement().all(...params), 0, 0);
    const r = this.st.run(...params);
    return new Result([], Number(r.changes), Number(r.lastInsertRowid));
  }
  executeForRawResultSync(params: Param[] = []) {
    const query = this.queryStatement();
    const columns = query.columns().map((column) => column.name);
    const rows = query.all(...params).map((row) => columns.map((name) => row[name]));
    return new Result(rows, 0, 0);
  }
  finalizeSync() {}
}

export class SQLiteDatabase {
  readonly raw = new DatabaseSync(':memory:');
  execSync(sql: string) { this.raw.exec(sql); }
  prepareSync(sql: string) { return new Statement(this.raw, sql, this.raw.prepare(sql)); }
}

export function openDatabaseSync() {
  return new SQLiteDatabase();
}
export function addDatabaseChangeListener() {
  return { remove() {} };
}
