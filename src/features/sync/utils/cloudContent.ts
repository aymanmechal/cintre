import { buildBackup, parseBackupValue } from '../../backup/utils/backup';
import type { Backup } from '../../backup/types/backup';
import type { WardrobeItem } from '../../../entities/piece/types/wardrobe';
import { LEGACY_STORAGE_LOCATION } from '../constants/sync';
import type { CloudContent } from '../types/sync';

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

export function isEmptyContent(content: CloudContent): boolean {
  return content.wardrobe.length === 0 && content.outfits.length === 0;
}

export function parseCloudContent(value: unknown): CloudContent | null {
  const backup = parseBackupValue(value);
  if (!backup) return null;
  const { photos: _photos, ...content } = backup;
  return content;
}
