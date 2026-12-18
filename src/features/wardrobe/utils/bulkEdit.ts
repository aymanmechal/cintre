import { parseTags } from '../../../entities/piece/utils/tags';
import {
  PIECE_SUBTYPES_BY_TYPE,
  type PieceSubtype,
} from '../../../entities/piece/constants/subtypes';
import { toPieceSubtype } from '../../../entities/piece/utils/subtypes';
import { subtypeOrGuess } from '../../../entities/piece/utils/subtypeGuess';
import type { Availability, OwnershipStatus } from '../../../entities/piece/constants/wardrobe';
import type { WardrobeItem } from '../../../entities/piece/types/wardrobe';

export function withAvailability(item: WardrobeItem, availability: Availability): WardrobeItem {
  return { ...item, availability };
}

export function withStatus(item: WardrobeItem, status: OwnershipStatus): WardrobeItem {
  return { ...item, status };
}

export function withFavorite(item: WardrobeItem, isFavorite: boolean): WardrobeItem {
  return { ...item, piece: { ...item.piece, isFavorite } };
}

export function withTags(item: WardrobeItem, tagsText: string): WardrobeItem {
  const tags = [...new Set([...item.piece.tags, ...parseTags(tagsText)])];
  return { ...item, piece: { ...item.piece, tags } };
}

export function withSubtype(item: WardrobeItem, subtype: PieceSubtype | null): WardrobeItem {
  if (subtype !== null && toPieceSubtype(item.piece.pieceType, subtype) === null) return item;
  return { ...item, piece: { ...item.piece, subtype } };
}

export function listGuessableItems(items: readonly WardrobeItem[]): WardrobeItem[] {
  return items.filter((item) => item.piece.subtype === null && subtypeOrGuess(item.piece) !== null);
}

export function withGuessedSubtype(item: WardrobeItem): WardrobeItem {
  return withSubtype(item, subtypeOrGuess(item.piece));
}

export function listSharedSubtypes(items: readonly WardrobeItem[]): readonly PieceSubtype[] {
  const pieceTypes = new Set(items.map((item) => item.piece.pieceType));
  const [pieceType] = pieceTypes;
  return pieceTypes.size === 1 ? PIECE_SUBTYPES_BY_TYPE[pieceType] : [];
}

export function areAllFavorites(items: readonly WardrobeItem[]): boolean {
  return items.length > 0 && items.every((item) => item.piece.isFavorite);
}

export function selectItemsByIds(
  items: readonly WardrobeItem[],
  selectedIds: readonly number[],
): WardrobeItem[] {
  return items.filter((item) => selectedIds.includes(item.piece.id));
}

export function toggleId(ids: readonly number[], id: number): number[] {
  return ids.includes(id) ? ids.filter((current) => current !== id) : [...ids, id];
}

export function formatSelectionCount(count: number): string {
  if (count === 0) return 'Aucune pièce sélectionnée';
  return `${count} pièce${count > 1 ? 's' : ''} sélectionnée${count > 1 ? 's' : ''}`;
}
