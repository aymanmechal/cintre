import { BatchPieceStatus, BatchPieceStep } from '../constants/batchImport';
import type { BatchPiece } from '../types/batchImport';
import { hasErrors, validatePieceForm } from './pieceFormValidation';

const STATUS_BY_BUSY_STEP: Partial<Record<BatchPieceStep, BatchPieceStatus>> = {
  [BatchPieceStep.Preparing]: BatchPieceStatus.Preparing,
  [BatchPieceStep.Waiting]: BatchPieceStatus.Waiting,
  [BatchPieceStep.Recognizing]: BatchPieceStatus.Recognizing,
};

export function isBatchPieceComplete(piece: BatchPiece): boolean {
  return !hasErrors(validatePieceForm(piece.values));
}

export function toBatchPieceStatus(piece: BatchPiece): BatchPieceStatus {
  const busyStatus = STATUS_BY_BUSY_STEP[piece.step];
  if (busyStatus) return busyStatus;
  if (!isBatchPieceComplete(piece)) return BatchPieceStatus.ToComplete;
  return piece.step === BatchPieceStep.Recognized
    ? BatchPieceStatus.Recognized
    : BatchPieceStatus.Ready;
}

export function formatAddPiecesLabel(count: number): string {
  return count > 1 ? `Ajouter les ${count} pièces` : 'Ajouter la pièce';
}
