import { describe, expect, it } from 'vitest';
import { transactionInputSchema } from '../src/schemas/transaction';

const base = {
  accountId: 'a', accountCurrency: 'USD', kind: 'expense', amountMinor: 500,
  occurredAt: '2026-10-09T12:00:00', categoryId: 'c',
};

describe('transactionInputSchema', () => {
  it('USD puro sin tasa es válido', () => {
    expect(transactionInputSchema.safeParse(base).success).toBe(true);
  });
  it('USD puro con tasa es inválido', () => {
    expect(transactionInputSchema.safeParse({ ...base, rateScaled: 1, rateSource: 'bcv' }).success).toBe(false);
  });
  it('cuenta VES exige tasa', () => {
    expect(transactionInputSchema.safeParse({ ...base, accountCurrency: 'VES' }).success).toBe(false);
    expect(transactionInputSchema.safeParse({ ...base, accountCurrency: 'VES', rateScaled: 36_000_000, rateSource: 'bcv' }).success).toBe(true);
  });
  it('monto debe ser positivo y entero', () => {
    expect(transactionInputSchema.safeParse({ ...base, amountMinor: 0 }).success).toBe(false);
    expect(transactionInputSchema.safeParse({ ...base, amountMinor: 1.5 }).success).toBe(false);
  });
  it('la comisión VES se acepta solo para gastos en cuentas VES', () => {
    const vesExpense = { ...base, accountCurrency: 'VES', rateScaled: 36_000_000, rateSource: 'bcv', commissionMinor: 1400 };
    expect(transactionInputSchema.parse(vesExpense).commissionMinor).toBe(1400);
    expect(transactionInputSchema.safeParse({ ...base, commissionMinor: 1400 }).success).toBe(false);
    expect(transactionInputSchema.safeParse({ ...vesExpense, kind: 'income' }).success).toBe(false);
    expect(transactionInputSchema.safeParse({ ...vesExpense, commissionMinor: -1 }).success).toBe(false);
  });
});

describe('respaldo con listas de compras', () => {
  it('acepta formatos anteriores y el actual, y rellena tablas ausentes', async () => {
    const { BACKUP_FORMAT, backupFileSchema } = await import('../src/schemas/backup');
    const empty = { categories: [], accounts: [], tags: [], exchange_rates: [], budgets: [], budget_items: [], transactions: [], transaction_tags: [] };
    for (const format of [1, 2, 3, BACKUP_FORMAT]) {
      const parsed = backupFileSchema.parse({ app: 'finly', format, exportedAt: '2026-10-10T00:00:00Z', tables: empty });
      expect(parsed.tables.shopping_lists).toEqual([]);
      expect(parsed.tables.shopping_items).toEqual([]);
    }
    expect(backupFileSchema.safeParse({ app: 'finly', format: 5, exportedAt: 'x', tables: empty }).success).toBe(false);
  });
});
