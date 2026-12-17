import { PIECE_TYPE_LABELS } from '../../../entities/piece/constants/categories';
import { PIECE_COLOR_LABELS } from '../../../entities/piece/constants/colors';
import { SEASON_LABELS } from '../../../entities/piece/constants/seasons';
import { isWearable } from '../../../entities/outfit/utils/combinations';
import type { WardrobeItem } from '../../../entities/piece/types/wardrobe';
import type { StylistPiece } from '../types/stylist';

function toStylistPiece({ piece }: WardrobeItem): StylistPiece {
  return {
    id: piece.id,
    name: piece.title,
    type: PIECE_TYPE_LABELS[piece.pieceType],
    color: piece.color ? PIECE_COLOR_LABELS[piece.color] : null,
    season: piece.season ? SEASON_LABELS[piece.season] : null,
    brand: piece.brand,
    tags: piece.tags,
  };
}

export function toStylistPieces(items: readonly WardrobeItem[]): StylistPiece[] {
  return items.filter(isWearable).map(toStylistPiece);
}
