import { PIECE_TYPE_LABELS } from '../constants/categories';
import { PIECE_COLOR_LABELS, type PieceColor } from '../constants/colors';
import { PIECE_SUBTYPE_LABELS } from '../constants/subtypes';
import { normalizeForSearch } from '../../../shared/utils/text';
import type { WardrobeItem } from '../types/wardrobe';

export function listPieceColors(item: WardrobeItem): PieceColor[] {
  const { color, secondaryColor } = item.piece;
  return [color, secondaryColor].filter((pieceColor) => pieceColor !== null);
}

export function matchesSearch(item: WardrobeItem, search: string): boolean {
  const { title, brand, size, tags, pieceType, subtype } = item.piece;
  const colorLabels = listPieceColors(item).map((color) => PIECE_COLOR_LABELS[color]);
  const words = [
    title,
    brand ?? '',
    size,
    ...colorLabels,
    PIECE_TYPE_LABELS[pieceType],
    subtype === null ? '' : PIECE_SUBTYPE_LABELS[subtype],
    ...tags,
  ].join(' ');
  return normalizeForSearch(words).includes(normalizeForSearch(search));
}
