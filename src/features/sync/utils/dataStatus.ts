import { OwnershipStatus } from '../../../entities/piece/constants/wardrobe';
import { LocalDataKind } from '../constants/dataStatus';
import type { CloudContent, SyncState } from '../types/sync';

const KILOBYTE = 1000;
const MEGABYTE = KILOBYTE * 1000;
const GIGABYTE = MEGABYTE * 1000;

export function countLocalData(content: CloudContent): Record<LocalDataKind, number> {
  const owned = content.wardrobe.filter((item) => item.status === OwnershipStatus.Owned).length;
  return {
    [LocalDataKind.Owned]: owned,
    [LocalDataKind.Wanted]: content.wardrobe.length - owned,
    [LocalDataKind.Archived]: content.archive.length,
    [LocalDataKind.TrashedPieces]: content.trash.length,
    [LocalDataKind.Outfits]: content.outfits.length,
    [LocalDataKind.TrashedOutfits]: content.outfitTrash?.length ?? 0,
    [LocalDataKind.WornDays]: new Set(content.wornLog.map((entry) => entry.date)).size,
  };
}

export function countPendingChanges(state: SyncState | null): number {
  return state ? Object.keys(state.pending).length : 0;
}

export function formatPendingChanges(count: number): string {
  return count > 1
    ? `${count} changements attendent d’être envoyés. Ils partiront dès que possible.`
    : '1 changement attend d’être envoyé. Il partira dès que possible.';
}

export function formatSnapshotCount(count: number): string {
  return count > 1 ? `${count} copies mises de côté` : '1 copie mise de côté';
}

function formatSize(value: number, unit: string): string {
  return new Intl.NumberFormat('fr-FR', {
    style: 'unit',
    unit,
    maximumFractionDigits: value < 10 ? 1 : 0,
  }).format(value);
}

export function formatStorageSize(bytes: number): string {
  if (bytes >= GIGABYTE) return formatSize(bytes / GIGABYTE, 'gigabyte');
  if (bytes >= MEGABYTE) return formatSize(bytes / MEGABYTE, 'megabyte');
  return formatSize(Math.max(1, Math.round(bytes / KILOBYTE)), 'kilobyte');
}
