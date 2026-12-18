import type { BatchPieceStep } from '../constants/batchImport';
import type { PieceFormValues } from './pieceForm';

export interface BatchPiece {
  key: string;
  values: PieceFormValues;
  step: BatchPieceStep;
}
