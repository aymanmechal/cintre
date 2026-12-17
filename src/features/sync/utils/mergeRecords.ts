import { SyncTable, type ServerRow, type SyncRecord, type SyncState } from '../types/sync';
import { RECORD_GROUPS, readRecord, recordFingerprint, recordKey } from './syncRecords';

export interface MergeResult {
  records: SyncRecord[];
  upserts: SyncRecord[];
  deletions: SyncRecord[];
  shadow: Record<string, string>;
}

interface ServerSide {
  rows: Map<string, ServerRow>;
  live: Map<string, SyncRecord>;
  unreadable: Set<string>;
}

function readServer(rows: readonly ServerRow[]): ServerSide {
  const side: ServerSide = { rows: new Map(), live: new Map(), unreadable: new Set() };
  for (const row of rows) {
    const key = recordKey(row);
    side.rows.set(key, row);
    if (row.deletedAt !== null) continue;
    const record = readRecord(row);
    if (record) side.live.set(key, record);
    else side.unreadable.add(key);
  }
  return side;
}

function hasContent(records: Map<string, SyncRecord>): boolean {
  return [...records.values()].some((record) => record.table !== SyncTable.Settings);
}

function isLocalNewer(changedAt: string | undefined, row: ServerRow | undefined): boolean {
  if (!row) return true;
  return changedAt !== undefined && Date.parse(changedAt) > Date.parse(row.updatedAt);
}

// Garde l'ordre local des éléments connus ; les nouveaux arrivent là où l'app les met.
function orderRecords(
  local: readonly SyncRecord[],
  serverRows: readonly ServerRow[],
  merged: Map<string, SyncRecord>,
): SyncRecord[] {
  return RECORD_GROUPS.flatMap(({ table, list, prepends }) => {
    const inGroup = (key: string) => {
      const record = merged.get(key);
      return record?.table === table && record.list === list;
    };
    const kept = local.map(recordKey).filter(inGroup);
    const keptSet = new Set(kept);
    const added = serverRows.map(recordKey).filter((key) => inGroup(key) && !keptSet.has(key));
    const keys = prepends ? [...added.reverse(), ...kept] : [...kept, ...added];
    return keys.map((key) => merged.get(key) as SyncRecord);
  });
}

// Fusion ligne par ligne entre l'appareil et les lignes en ligne (règles : synchro.md).
// state = null : première synchro de ce compte sur l'appareil.
export function mergeRecords(
  localRecords: readonly SyncRecord[],
  serverRows: readonly ServerRow[],
  state: Pick<SyncState, 'shadow' | 'pending'> | null,
): MergeResult {
  const local = new Map(localRecords.map((record) => [recordKey(record), record]));
  const server = readServer(serverRows);
  const merged = new Map<string, SyncRecord>();
  const upserts: SyncRecord[] = [];
  const deletions: SyncRecord[] = [];
  const shadow: Record<string, string> = {};

  if (state === null) {
    const source = server.rows.size > 0 ? server.live : local;
    for (const [key, record] of source) merged.set(key, record);
    if (server.rows.size === 0) upserts.push(...local.values());
  } else {
    const isLocalEmpty = !hasContent(local);
    const keys = new Set([...local.keys(), ...server.rows.keys(), ...Object.keys(state.shadow)]);
    for (const key of keys) {
      const localRecord = local.get(key);
      if (server.unreadable.has(key)) {
        if (localRecord) merged.set(key, localRecord);
        if (state.shadow[key] !== undefined) shadow[key] = state.shadow[key];
        continue;
      }
      const serverRecord = server.live.get(key);
      const base = state.shadow[key];
      const localPrint = localRecord && recordFingerprint(localRecord);
      const serverPrint = serverRecord && recordFingerprint(serverRecord);
      const localChanged = localPrint !== base && !(isLocalEmpty && !localRecord);
      const keepsLocal =
        localChanged &&
        (serverPrint === base ||
          localPrint === serverPrint ||
          isLocalNewer(state.pending[key], server.rows.get(key)));
      const result = keepsLocal ? localRecord : serverRecord;
      if (keepsLocal && localPrint !== serverPrint) {
        if (localRecord) upserts.push(localRecord);
        else if (serverRecord) deletions.push(serverRecord);
      }
      if (result) {
        merged.set(key, result);
        shadow[key] = recordFingerprint(result);
      }
    }
  }
  if (state === null) {
    for (const [key, record] of merged) shadow[key] = recordFingerprint(record);
  }
  return { records: orderRecords(localRecords, serverRows, merged), upserts, deletions, shadow };
}
