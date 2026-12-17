import { useWardrobe } from '../../../entities/piece/context/useWardrobe';
import type { Piece } from '../../../entities/piece/types/piece';
import type { PieceFormValues } from '../types/pieceForm';
import type { WardrobeItem } from '../../../entities/piece/types/wardrobe';
import { applyPieceFormValues, buildWardrobeItem } from '../utils/pieceFormValues';

export function useEditPiece(item: WardrobeItem): (values: PieceFormValues) => Promise<Piece> {
  const { updateItem } = useWardrobe();

  return async (values) => {
    const editedPiece = applyPieceFormValues(item.piece, values);
    updateItem(buildWardrobeItem(editedPiece, values, item.lastWornOn));
    return editedPiece;
  };
}
