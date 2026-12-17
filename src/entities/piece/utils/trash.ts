import { collectPiecePhotoIds } from './piecePhotos';
import { TRASH_RETENTION_DAYS } from '../constants/wardrobe';
import type { TrashedItem } from '../types/wardrobe';
import { countDaysSince } from './wornDates';

interface Trashed {
  deletedOn: string;
}

export function countDaysBeforePurge(trashed: Trashed, today: Date): number {
  return Math.max(0, TRASH_RETENTION_DAYS - countDaysSince(trashed.deletedOn, today));
}

function isExpired(trashed: Trashed, today: Date): boolean {
  return countDaysSince(trashed.deletedOn, today) >= TRASH_RETENTION_DAYS;
}

export function removeExpiredItems<Item extends Trashed>(
  trash: readonly Item[],
  today: Date,
): Item[] {
  return trash.filter((trashed) => !isExpired(trashed, today));
}

export function formatDaysBeforePurge(days: number): string {
  if (days <= 1) return 'Disparaît demain';
  return `Disparaît dans ${days} jours`;
}

export function collectPhotoIds(trash: readonly TrashedItem[]): string[] {
  return trash.flatMap(({ item }) => collectPiecePhotoIds(item.piece));
}
