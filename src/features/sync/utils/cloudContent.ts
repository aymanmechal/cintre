import { buildBackup, parseBackupValue } from '../../backup/utils/backup';
import type { Backup } from '../../backup/types/backup';
import type { WardrobeItem } from '../../../entities/piece/types/wardrobe';
import { LEGACY_STORAGE_LOCATION, MIRROR_SYNC_VERSION } from '../constants/sync';
import type { CloudContent, SyncRecord } from '../types/sync';
import { fingerprint, recordsToContent } from './syncRecords';

function withLegacyLocation(item: WardrobeItem): WardrobeItem & { location: string } {
  return { ...item, location: LEGACY_STORAGE_LOCATION };
}

export function buildCloudContent(content: CloudContent, savedOn: string): Backup {
  const backup = buildBackup({ ...content, photos: {} }, savedOn);
  return {
    ...backup,
    wardrobe: backup.wardrobe.map(withLegacyLocation),
    trash: backup.trash.map((trashed) => ({ ...trashed, item: withLegacyLocation(trashed.item) })),
    archive: backup.archive.map((archived) => ({
      ...archived,
      item: withLegacyLocation(archived.item),
    })),
  };
}

export interface Mirror {
  content: Backup & { syncVersion: number };
  print: string;
}

// Le bloc user_data réécrit pour les anciennes versions, à partir des lignes telles qu'en ligne :
// le déclencheur import_legacy_user_data compare les blocs suivants à celui-ci.
export function buildMirror(serverRecords: readonly SyncRecord[], savedOn: string): Mirror {
  const { outfitTrash: _outfitTrash, ...content } = recordsToContent(serverRecords);
  const { exportedOn: _exportedOn, ...comparable } = buildCloudContent(content, savedOn);
  return {
    content: { ...buildCloudContent(content, savedOn), syncVersion: MIRROR_SYNC_VERSION },
    print: fingerprint(comparable),
  };
}

export function isEmptyContent(content: CloudContent): boolean {
  return content.wardrobe.length === 0 && content.outfits.length === 0;
}

export function parseCloudContent(value: unknown): CloudContent | null {
  const backup = parseBackupValue(value);
  if (!backup) return null;
  const { photos: _photos, ...content } = backup;
  return content;
}
