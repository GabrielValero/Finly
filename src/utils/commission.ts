import type { Currency } from './money';

export function expenseDebitMinor(input: {
  amountMinor: number;
  commissionMinor: number;
  commissionApplies: boolean;
}): number {
  return input.amountMinor + (input.commissionApplies ? input.commissionMinor : 0);
}

export function initialCommissionMinor(input: {
  isEdit: boolean;
  kind: 'income' | 'expense';
  accountCurrency: Currency;
  existingCommissionMinor?: number | null;
}): number {
  if (input.isEdit) return input.existingCommissionMinor ?? 0;
  return input.kind === 'expense' && input.accountCurrency === 'VES' ? 1400 : 0;
}
