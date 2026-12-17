import { vi } from 'vitest';
import type { CloudContent, ServerRow, SyncRecord } from '../features/sync/types/sync';
import { contentToRecords, recordKey } from '../features/sync/utils/syncRecords';

// Lignes en ligne simulées, pour remplacer api/rowsApi dans les tests :
// vi.mock('…/sync/api/rowsApi', () => import('…/test/fakeRowsApi')).
const rowsByUser = new Map<string, ServerRow[]>();

function rowsOf(userId: string): ServerRow[] {
  const rows = rowsByUser.get(userId) ?? [];
  rowsByUser.set(userId, rows);
  return rows;
}

function write(userId: string, record: SyncRecord, deletedAt: string | null): void {
  const rows = rowsOf(userId);
  const row = { ...record, deletedAt, updatedAt: new Date().toISOString() };
  const index = rows.findIndex((existing) => recordKey(existing) === recordKey(record));
  if (index === -1) rows.push(row);
  else rows[index] = row;
}

export function resetServerRows(): void {
  rowsByUser.clear();
}

export function readServerRows(userId: string): ServerRow[] {
  return structuredClone(rowsOf(userId));
}

// Comme la migration du bloc : chaque élément dans sa ligne.
export function seedServerRows(userId: string, content: CloudContent): void {
  for (const record of contentToRecords(content)) write(userId, record, null);
}

export function setServerRow(userId: string, row: ServerRow): void {
  const rows = rowsOf(userId);
  const index = rows.findIndex((existing) => recordKey(existing) === recordKey(row));
  if (index === -1) rows.push(row);
  else rows[index] = row;
}

export const migrateMyUserData = vi.fn(async () => {});

export const fetchRows = vi.fn(async (userId: string) => readServerRows(userId));

export const upsertRecords = vi.fn(async (userId: string, records: readonly SyncRecord[]) => {
  for (const record of records) write(userId, record, null);
});

export const markRecordsDeleted = vi.fn(async (userId: string, records: readonly SyncRecord[]) => {
  for (const record of records) write(userId, record, new Date().toISOString());
});
