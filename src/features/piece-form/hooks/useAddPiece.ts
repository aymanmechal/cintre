import { useWardrobe } from '../../../entities/piece/context/useWardrobe';
import type { Piece } from '../../../entities/piece/types/piece';
import type { PieceFormValues } from '../types/pieceForm';
import { buildCustomPiece } from '../utils/customPiece';
import { buildWardrobeItem } from '../utils/pieceFormValues';

export function useAddPiece(): (values: PieceFormValues) => Promise<Piece> {
  const { addItem } = useWardrobe();

  return async (values) => {
    const piece = buildCustomPiece(values);
    addItem(buildWardrobeItem(piece, values));
    return piece;
  };
}
