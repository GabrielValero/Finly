import { z } from 'zod';

/** Versión del formato del archivo de respaldo (no de la BD). Súbela si cambia la estructura. */
/** 2 añade listas de compras, 3 deudas y 4 comisión; se siguen aceptando formatos anteriores. */
export const BACKUP_FORMAT = 4;

/** Orden seguro para insertar (padres antes que hijos); para borrar se recorre al revés. */
export const BACKUP_TABLES = ['categories', 'accounts', 'tags', 'exchange_rates', 'budgets', 'budget_items', 'transactions', 'transaction_tags', 'shopping_lists', 'shopping_items', 'debts', 'debt_payments'] as const;
export type BackupTable = (typeof BACKUP_TABLES)[number];

const OPTIONAL_TABLES: readonly BackupTable[] = ['shopping_lists', 'shopping_items', 'debts', 'debt_payments'];

const cell = z.union([z.string(), z.number(), z.null()]);
const row = z.record(z.string(), cell);

export const backupFileSchema = z.object({
  app: z.literal('finly'),
  // Los formatos 1–3 no incluyen commission_minor; SQLite restaura cero por defecto.
  format: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(BACKUP_FORMAT)]),
  exportedAt: z.string(),
  // Las tablas añadidas después del formato 1 son opcionales al leer (respaldos viejos).
  tables: z.object(
    Object.fromEntries(
      BACKUP_TABLES.map((t) => [t, OPTIONAL_TABLES.includes(t) ? z.array(row).default([]) : z.array(row)]),
    ) as Record<BackupTable, z.ZodArray<typeof row>>,
  ),
});

export type BackupFile = z.infer<typeof backupFileSchema>;
