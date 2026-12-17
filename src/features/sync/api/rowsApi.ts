import { getSupabase } from '../../../shared/supabase/supabaseClient';
import { ROWS_PAGE_SIZE, ROWS_PUSH_CHUNK_SIZE } from '../constants/sync';
import { SyncTable, type RecordList, type ServerRow, type SyncRecord } from '../types/sync';

interface RowData {
  id: string;
  list: RecordList;
  data: unknown;
  deleted_at: string | null;
  updated_at: string;
}

function chunk<Item>(items: readonly Item[]): Item[][] {
  const chunks: Item[][] = [];
  for (let start = 0; start < items.length; start += ROWS_PUSH_CHUNK_SIZE) {
    chunks.push(items.slice(start, start + ROWS_PUSH_CHUNK_SIZE));
  }
  return chunks;
}

// Copie le bloc user_data du compte dans les lignes. Sans effet si c'est déjà fait.
export async function migrateMyUserData(): Promise<void> {
  const supabase = await getSupabase();
  if (!supabase) return;
  const { error } = await supabase.rpc('migrate_my_user_data');
  if (error) throw error;
}

async function fetchTableRows(userId: string, table: SyncTable): Promise<ServerRow[]> {
  const supabase = await getSupabase();
  if (!supabase) return [];
  const rows: ServerRow[] = [];
  for (let start = 0; ; start += ROWS_PAGE_SIZE) {
    const { data, error } = await supabase
      .from(table)
      .select('id, list, data, deleted_at, updated_at')
      .eq('user_id', userId)
      .order('created_at')
      .order('id')
      .range(start, start + ROWS_PAGE_SIZE - 1);
    if (error) throw error;
    const page = data as RowData[];
    rows.push(
      ...page.map((row) => ({
        table,
        id: row.id,
        list: row.list,
        data: row.data,
        deletedAt: row.deleted_at,
        updatedAt: row.updated_at,
      })),
    );
    if (page.length < ROWS_PAGE_SIZE) return rows;
  }
}

// Toutes les lignes du compte, supprimées comprises, dans l'ordre de création.
export async function fetchRows(userId: string): Promise<ServerRow[]> {
  const tables = await Promise.all(
    Object.values(SyncTable).map((table) => fetchTableRows(userId, table)),
  );
  return tables.flat();
}

export async function upsertRecords(userId: string, records: readonly SyncRecord[]): Promise<void> {
  const supabase = await getSupabase();
  if (!supabase) return;
  for (const table of Object.values(SyncTable)) {
    const rows = records
      .filter((record) => record.table === table)
      .map(({ id, list, data }) => ({ user_id: userId, id, list, data, deleted_at: null }));
    for (const part of chunk(rows)) {
      const { error } = await supabase.from(table).upsert(part, { onConflict: 'user_id,id' });
      if (error) throw error;
    }
  }
}

// Suppression douce : la ligne reste, avec deleted_at.
export async function markRecordsDeleted(
  userId: string,
  records: readonly SyncRecord[],
): Promise<void> {
  const supabase = await getSupabase();
  if (!supabase) return;
  for (const table of Object.values(SyncTable)) {
    const ids = records.filter((record) => record.table === table).map((record) => record.id);
    for (const part of chunk(ids)) {
      const { error } = await supabase
        .from(table)
        .update({ deleted_at: new Date().toISOString() })
        .eq('user_id', userId)
        .in('id', part);
      if (error) throw error;
    }
  }
}
