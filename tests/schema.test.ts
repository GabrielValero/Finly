import { readdirSync, readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { beforeEach, describe, expect, it } from 'vitest';

const dir = new URL('../drizzle/', import.meta.url);
const sqlText = readdirSync(dir).filter((f) => f.endsWith('.sql')).sort().map((f) => readFileSync(new URL(f, dir), 'utf8')).join('\n--> statement-breakpoint\n');

let db: DatabaseSync;
beforeEach(() => {
  db = new DatabaseSync(':memory:');
  db.exec('PRAGMA foreign_keys = ON');
  for (const stmt of sqlText.split('--> statement-breakpoint')) db.exec(stmt);
  db.exec(`INSERT INTO accounts(id,name,currency,icon,opening_minor,sort_order,updated_at) VALUES
    ('usd','Binance','USD','dollar',0,0,0), ('ves','Banesco','VES','bank',0,1,0);
   INSERT INTO categories(id,name,icon,kind,exclude_from_reports,updated_at) VALUES ('c','Comida','food','expense',0,0);`);
});

type Row = Partial<{
  id: string; account_id: string; account_currency: string; kind: string; amount_minor: number;
  category_id: string | null; rate_scaled: number | null; rate_source: string | null;
  listed_amount_minor: number | null; listed_currency: string | null; transfer_id: string | null; commission_minor: number;
}>;

function insert(row: Row) {
  const r = {
    id: crypto.randomUUID(), account_id: 'usd', account_currency: 'USD', kind: 'expense', amount_minor: -100,
    category_id: 'c', rate_scaled: null, rate_source: null, listed_amount_minor: null, listed_currency: null,
    transfer_id: null, commission_minor: 0, ...row,
  };
  db.prepare(`INSERT INTO transactions(id,account_id,account_currency,kind,amount_minor,occurred_at,category_id,concept,
      rate_scaled,rate_source,listed_amount_minor,listed_currency,transfer_id,commission_minor,updated_at)
    VALUES (?,?,?,?,?,'2026-10-09T12:00:00',?,'',?,?,?,?,?,?,0)`).run(
    r.id, r.account_id, r.account_currency, r.kind, r.amount_minor, r.category_id,
    r.rate_scaled, r.rate_source, r.listed_amount_minor, r.listed_currency, r.transfer_id, r.commission_minor);
}

describe('regla de tasa (CHECK tx_rate_rule)', () => {
  it('gasto USD puro sin tasa: OK', () => {
    expect(() => insert({})).not.toThrow();
  });
  it('gasto USD puro con tasa: rechazado', () => {
    expect(() => insert({ rate_scaled: 36_000_000, rate_source: 'bcv' })).toThrow();
  });
  it('gasto en cuenta VES sin tasa: rechazado', () => {
    expect(() => insert({ account_id: 'ves', account_currency: 'VES', amount_minor: -36500 })).toThrow();
  });
  it('gasto en cuenta VES con tasa: OK', () => {
    expect(() => insert({ account_id: 'ves', account_currency: 'VES', amount_minor: -36500, rate_scaled: 36_500_000, rate_source: 'bcv' })).not.toThrow();
  });
  it('USD pagado con precio listado en Bs requiere tasa', () => {
    const listed = { listed_amount_minor: 36500, listed_currency: 'VES' };
    expect(() => insert(listed)).toThrow();
    expect(() => insert({ ...listed, rate_scaled: 36_500_000, rate_source: 'manual' })).not.toThrow();
  });
  it('la comisión solo se admite en gastos VES y debe ser no negativa', () => {
    expect(() => insert({ account_id: 'ves', account_currency: 'VES', amount_minor: -100, rate_scaled: 36_500_000, rate_source: 'bcv', commission_minor: 1400 })).not.toThrow();
    expect(() => insert({ commission_minor: 1400 })).toThrow();
    expect(() => insert({ kind: 'income', account_id: 'ves', account_currency: 'VES', amount_minor: 100, rate_scaled: 36_500_000, rate_source: 'bcv', commission_minor: 1400 })).toThrow();
    expect(() => insert({ commission_minor: -1 })).toThrow();
  });
  it('movimientos existentes reciben comisión cero por defecto', () => {
    db.prepare(`INSERT INTO transactions(id,account_id,account_currency,kind,amount_minor,occurred_at,category_id,concept,updated_at)
      VALUES ('old','usd','USD','expense',-100,'2026-10-09T12:00:00','c','',0)`).run();
    expect(db.prepare(`SELECT commission_minor FROM transactions WHERE id = 'old'`).get()).toEqual({ commission_minor: 0 });
  });
});

describe('otras invariantes', () => {
  it('signo coherente con el tipo', () => {
    expect(() => insert({ kind: 'expense', amount_minor: 100 })).toThrow();
    expect(() => insert({ kind: 'income', amount_minor: -100 })).toThrow();
    expect(() => insert({ amount_minor: 0 })).toThrow();
  });
  it('categoría obligatoria salvo transferencias', () => {
    expect(() => insert({ category_id: null })).toThrow();
    expect(() => insert({ kind: 'transfer', category_id: null, transfer_id: 't1', amount_minor: -100 })).not.toThrow();
  });
  it('transfer_id solo en transferencias', () => {
    expect(() => insert({ transfer_id: 't1' })).toThrow();
    expect(() => insert({ kind: 'transfer', category_id: null, transfer_id: null })).toThrow();
  });
  it('FK: cuenta inexistente rechazada', () => {
    expect(() => insert({ account_id: 'nope' })).toThrow();
  });
});

describe('migración de comisión', () => {
  it('agrega cero a movimientos existentes sin alterar el importe', () => {
    const legacyDb = new DatabaseSync(':memory:');
    legacyDb.exec('PRAGMA foreign_keys = ON');
    const migrations = readdirSync(dir).filter((f) => f.endsWith('.sql')).sort();
    for (const file of migrations.slice(0, -1)) {
      for (const stmt of readFileSync(new URL(file, dir), 'utf8').split('--> statement-breakpoint')) legacyDb.exec(stmt);
    }
    legacyDb.exec(`INSERT INTO accounts(id,name,currency,icon,opening_minor,sort_order,updated_at) VALUES ('old','Old','VES','cash',0,0,0);
      INSERT INTO categories(id,name,icon,kind,exclude_from_reports,updated_at) VALUES ('oldcat','Old','food','expense',0,0);
      INSERT INTO transactions(id,account_id,account_currency,kind,amount_minor,occurred_at,category_id,concept,rate_scaled,rate_source,updated_at)
      VALUES ('oldtx','old','VES','expense',-36500,'2026-10-09T12:00:00','oldcat','',36500000,'manual',0);`);
    legacyDb.exec(readFileSync(new URL(migrations.at(-1)!, dir), 'utf8'));
    expect(legacyDb.prepare(`SELECT amount_minor, commission_minor FROM transactions WHERE id='oldtx'`).get()).toEqual({ amount_minor: -36500, commission_minor: 0 });
    legacyDb.close();
  });
});

describe('transferencias', () => {
  const leg = (o: Row) => insert({ kind: 'transfer', category_id: null, transfer_id: 't1', ...o });
  it('dos patas con tasa implícita entre monedas distintas: OK', () => {
    expect(() => leg({ account_id: 'usd', account_currency: 'USD', amount_minor: -5000, rate_scaled: 870_000_000, rate_source: 'manual' })).not.toThrow();
    expect(() => leg({ account_id: 'ves', account_currency: 'VES', amount_minor: 4_350_000, rate_scaled: 870_000_000, rate_source: 'manual' })).not.toThrow();
  });
  it('una transferencia sin transfer_id o un gasto con transfer_id: rechazado', () => {
    expect(() => insert({ kind: 'transfer', category_id: null, amount_minor: -100 })).toThrow();
    expect(() => insert({ transfer_id: 't9' })).toThrow();
  });
  it('borrado lógico de ambas patas deja los saldos intactos', () => {
    leg({ id: 'a', account_id: 'usd', account_currency: 'USD', amount_minor: -5000, rate_scaled: 870_000_000, rate_source: 'manual' });
    leg({ id: 'b', account_id: 'ves', account_currency: 'VES', amount_minor: 4_350_000, rate_scaled: 870_000_000, rate_source: 'manual' });
    db.exec("UPDATE transactions SET deleted_at = 1 WHERE transfer_id = 't1'");
    const live = db.prepare('SELECT count(*) AS n FROM transactions WHERE deleted_at IS NULL').get() as { n: number };
    expect(live.n).toBe(0);
  });
});
