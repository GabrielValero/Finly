import { describe, expect, it } from 'vitest';
import { expenseDebitMinor, initialCommissionMinor } from '../src/utils/commission';
import { BACKUP_FORMAT, BACKUP_TABLES, backupFileSchema } from '../src/schemas/backup';

describe('expenseDebitMinor', () => {
  it('includes commission only when a nonzero commission is charged', () => {
    expect(expenseDebitMinor({ amountMinor: 36500, commissionMinor: 1400, commissionApplies: true })).toBe(37900);
    expect(expenseDebitMinor({ amountMinor: 36500, commissionMinor: 0, commissionApplies: false })).toBe(36500);
    expect(expenseDebitMinor({ amountMinor: 36500, commissionMinor: 1400, commissionApplies: false })).toBe(36500);
  });
});

describe('initialCommissionMinor', () => {
  it('defaults new expense captures in VES to 14 Bs only', () => {
    expect(initialCommissionMinor({ isEdit: false, kind: 'expense', accountCurrency: 'VES' })).toBe(1400);
    expect(initialCommissionMinor({ isEdit: false, kind: 'expense', accountCurrency: 'USD' })).toBe(0);
    expect(initialCommissionMinor({ isEdit: false, kind: 'income', accountCurrency: 'VES' })).toBe(0);
  });

  it('keeps stored commission when editing and does not default legacy records', () => {
    expect(initialCommissionMinor({ isEdit: true, kind: 'expense', accountCurrency: 'VES', existingCommissionMinor: 700 })).toBe(700);
    expect(initialCommissionMinor({ isEdit: true, kind: 'expense', accountCurrency: 'VES' })).toBe(0);
  });

  it('accepts backup formats 1–3 and emits format 4 for the commission field', () => {
    const tables = Object.fromEntries(BACKUP_TABLES.map((table) => [table, []]));
    const backup = { app: 'finly', exportedAt: '2026-12-27T00:00:00.000Z', tables };
    expect(BACKUP_FORMAT).toBe(4);
    for (const format of [1, 2, 3, 4]) {
      expect(backupFileSchema.safeParse({ ...backup, format }).success).toBe(true);
    }
  });
});
