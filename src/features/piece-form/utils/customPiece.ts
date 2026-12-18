import type { Piece } from '../../../entities/piece/types/piece';
import type { PieceFormValues } from '../types/pieceForm';
import { toPieceFields } from './pieceFormValues';

let lastCustomPieceId = 0;

function createCustomPieceId(): number {
  lastCustomPieceId = Math.min(-Date.now(), lastCustomPieceId - 1);
  return lastCustomPieceId;
}

export function buildCustomPiece(values: PieceFormValues): Piece {
  return {
    id: createCustomPieceId(),
    isFavorite: false,
    ...toPieceFields(values),
  };
}
