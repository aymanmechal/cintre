import { PIECE_TYPES, type PieceType } from '../../../entities/piece/constants/categories';
import { OwnershipStatus } from '../../../entities/piece/constants/wardrobe';
import type { WardrobeItem } from '../../../entities/piece/types/wardrobe';
import { selectItemsByStatus } from '../../../entities/piece/utils/wardrobe';

export interface TypeCount {
  pieceType: PieceType;
  count: number;
}

/** Nombre de pièces possédées par type, sans les types vides, dans l'ordre des types. */
export function countOwnedByType(items: readonly WardrobeItem[]): TypeCount[] {
  const owned = selectItemsByStatus(items, OwnershipStatus.Owned);
  return PIECE_TYPES.map((pieceType) => ({
    pieceType,
    count: owned.filter((item) => item.piece.pieceType === pieceType).length,
  })).filter(({ count }) => count > 0);
}
