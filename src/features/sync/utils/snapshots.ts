import { isRecord } from '../../../shared/utils/isRecord';
import { formatPieceCount } from '../../../shared/utils/format';
import { formatOutfitCount, hasSamePieces } from '../../../entities/outfit/utils/outfits';
import type { Outfit } from '../../../entities/outfit/types/outfit';
import type { WardrobeItem } from '../../../entities/piece/types/wardrobe';
import { MAX_SNAPSHOTS } from '../constants/snapshots';
import type { RecordCounts, Snapshot } from '../types/snapshot';
import type { CloudContent } from '../types/sync';
import { buildCloudContent, parseCloudContent } from './cloudContent';

const ISO_DATE_LENGTH = 10;

const SAVED_AT_FORMAT = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long', timeStyle: 'short' });

function collectPieceIds(content: CloudContent): Set<number> {
  return new Set([
    ...content.wardrobe.map((item) => item.piece.id),
    ...content.trash.map((trashed) => trashed.item.piece.id),
    ...content.archive.map((archived) => archived.item.piece.id),
  ]);
}

export function findMissingRecords(current: CloudContent, source: CloudContent): CloudContent {
  const knownPieceIds = collectPieceIds(current);
  const knownOutfitIds = new Set(current.outfits.map((outfit) => outfit.id));
  const knownEntryIds = new Set(current.wornLog.map((entry) => entry.id));
  const isUnknownItem = (item: WardrobeItem) => !knownPieceIds.has(item.piece.id);
  const isUnknownOutfit = (outfit: Outfit) =>
    !knownOutfitIds.has(outfit.id) && !hasSamePieces(current.outfits, outfit.pieceIds);

  return {
    wardrobe: source.wardrobe.filter(isUnknownItem),
    trash: source.trash.filter((trashed) => isUnknownItem(trashed.item)),
    archive: source.archive.filter((archived) => isUnknownItem(archived.item)),
    outfits: source.outfits.filter(isUnknownOutfit),
    wornLog: source.wornLog.filter((entry) => !knownEntryIds.has(entry.id)),
  };
}

export function countRecords(content: CloudContent): RecordCounts {
  return {
    pieces: content.wardrobe.length + content.trash.length + content.archive.length,
    outfits: content.outfits.length,
    wornEntries: content.wornLog.length,
  };
}

export function hasRecords(counts: RecordCounts): boolean {
  return counts.pieces + counts.outfits + counts.wornEntries > 0;
}

export function countMissingRecords(current: CloudContent, source: CloudContent): RecordCounts {
  return countRecords(findMissingRecords(current, source));
}

export function losesRecords(local: CloudContent, incoming: CloudContent): boolean {
  return hasRecords(countMissingRecords(incoming, local));
}

export function mergeMissingRecords(current: CloudContent, source: CloudContent): CloudContent {
  const missing = findMissingRecords(current, source);
  return {
    ...current,
    wardrobe: [...current.wardrobe, ...missing.wardrobe],
    trash: [...current.trash, ...missing.trash],
    archive: [...current.archive, ...missing.archive],
    outfits: [...current.outfits, ...missing.outfits],
    wornLog: [...current.wornLog, ...missing.wornLog],
  };
}

export function addSnapshot(snapshots: readonly Snapshot[], snapshot: Snapshot): Snapshot[] {
  return [snapshot, ...snapshots].slice(0, MAX_SNAPSHOTS);
}

export function toStoredSnapshot(snapshot: Snapshot): unknown {
  const savedOn = snapshot.savedAt.slice(0, ISO_DATE_LENGTH);
  return { ...snapshot, content: buildCloudContent(snapshot.content, savedOn) };
}

function hasSnapshotFields(
  value: unknown,
): value is { id: string; userId: string; savedAt: string; content: unknown } {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.userId === 'string' &&
    typeof value.savedAt === 'string'
  );
}

function toSnapshot(value: unknown): Snapshot | null {
  if (!hasSnapshotFields(value)) return null;
  const content = parseCloudContent(value.content);
  return content ? { id: value.id, userId: value.userId, savedAt: value.savedAt, content } : null;
}

export function selectUserSnapshots(
  snapshots: readonly Snapshot[],
  userId: string | null,
): Snapshot[] {
  return snapshots.filter((snapshot) => snapshot.userId === userId);
}

export function parseSnapshots(value: unknown): Snapshot[] {
  if (!Array.isArray(value)) return [];
  return value.map(toSnapshot).filter((snapshot) => snapshot !== null);
}

export function parseSnapshotsText(text: string | null): Snapshot[] {
  try {
    return text === null ? [] : parseSnapshots(JSON.parse(text));
  } catch {
    return [];
  }
}

function formatWornEntryCount(count: number): string {
  return `${count} jour${count > 1 ? 's' : ''} du calendrier`;
}

export function formatRecordCounts(counts: RecordCounts): string {
  return [
    counts.outfits > 0 ? formatOutfitCount(counts.outfits) : '',
    counts.pieces > 0 ? formatPieceCount(counts.pieces) : '',
    counts.wornEntries > 0 ? formatWornEntryCount(counts.wornEntries) : '',
  ]
    .filter((part) => part !== '')
    .join(', ');
}

export function formatSavedAt(savedAt: string): string {
  const date = new Date(savedAt);
  return Number.isNaN(date.getTime()) ? savedAt : SAVED_AT_FORMAT.format(date);
}
