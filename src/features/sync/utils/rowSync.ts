import { toIsoDate } from '../../../shared/utils/dates';
import { collectWardrobePhotoIds } from '../../../entities/piece/utils/wardrobePhotos';
import { pushCloudContent } from '../api/cloudApi';
import { fetchRows, markRecordsDeleted, migrateMyUserData, upsertRecords } from '../api/rowsApi';
import type { CloudContent, SyncRecord } from '../types/sync';
import { buildMirror } from './cloudContent';
import { mergeRecords } from './mergeRecords';
import { syncPhotos } from './photoSync';
import { readLocalRecords, recordFingerprint, recordKey, recordsToContent } from './syncRecords';
import { loadSyncState, saveSyncState } from './syncStateStore';

export interface RowSyncTarget {
  readLocal: () => CloudContent;
  apply: (content: CloudContent) => void;
}

function isSameContent(a: readonly SyncRecord[], b: readonly SyncRecord[]): boolean {
  const print = (records: readonly SyncRecord[]) =>
    records.map((record) => `${recordKey(record)}=${recordFingerprint(record)}`).join('|');
  return print(a) === print(b);
}

// Une synchro complète : lire les lignes, fusionner, envoyer, appliquer ici, miroir user_data.
// Si le contenu local change pendant les échanges réseau, rien n'est appliqué ni noté et elle
// renvoie false : à relancer, elle repartira du nouveau contenu (les envois faits seront égaux).
export async function syncRows(userId: string, target: RowSyncTarget): Promise<boolean> {
  const state = loadSyncState(userId);
  if (!state) await migrateMyUserData();
  const local = target.readLocal();
  const serverRows = await fetchRows(userId);
  const localRecords = readLocalRecords(local);
  const merge = mergeRecords(localRecords, serverRows, state);
  await upsertRecords(userId, merge.upserts);
  await markRecordsDeleted(userId, merge.deletions);
  if (target.readLocal() !== local) return false;

  saveSyncState({ userId, shadow: merge.shadow, pending: {}, mirror: state?.mirror ?? null });
  if (!isSameContent(localRecords, merge.records)) target.apply(recordsToContent(merge.records));

  const serverData = new Map<string, SyncRecord>(
    serverRows.filter((row) => row.deletedAt === null).map((row) => [recordKey(row), row]),
  );
  for (const record of merge.upserts) serverData.set(recordKey(record), record);
  const mirror = buildMirror(
    merge.records.map((record) => serverData.get(recordKey(record)) ?? record),
    toIsoDate(new Date()),
  );
  if (mirror.print !== state?.mirror) {
    await pushCloudContent(userId, mirror.content);
    const current = loadSyncState(userId);
    if (current) saveSyncState({ ...current, mirror: mirror.print });
  }

  const merged = recordsToContent(merge.records);
  await syncPhotos(userId, collectWardrobePhotoIds(merged.wardrobe, merged.trash, merged.archive));
  return true;
}
