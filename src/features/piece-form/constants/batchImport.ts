import { PIECE_COLOR_LABELS, PIECE_COLORS } from '../../../entities/piece/constants/colors';
import { BadgeTone } from '../../../shared/ui/Badge/badgeTone';
import type { SelectOption } from '../../../shared/ui/Form/selectOption';

export const MAX_BATCH_PHOTOS = 20;

export enum BatchPieceStep {
  Preparing = 'preparing',
  Waiting = 'waiting',
  Recognizing = 'recognizing',
  Recognized = 'recognized',
  Idle = 'idle',
}

export const BUSY_BATCH_PIECE_STEPS: readonly BatchPieceStep[] = [
  BatchPieceStep.Preparing,
  BatchPieceStep.Waiting,
  BatchPieceStep.Recognizing,
];

export enum BatchPieceStatus {
  Preparing = 'preparing',
  Waiting = 'waiting',
  Recognizing = 'recognizing',
  Recognized = 'recognized',
  Ready = 'ready',
  ToComplete = 'toComplete',
}

export const BATCH_PIECE_STATUS_LABELS: Record<BatchPieceStatus, string> = {
  [BatchPieceStatus.Preparing]: 'Préparation…',
  [BatchPieceStatus.Waiting]: 'En attente',
  [BatchPieceStatus.Recognizing]: 'Reconnaissance en cours…',
  [BatchPieceStatus.Recognized]: 'Reconnue, à vérifier',
  [BatchPieceStatus.Ready]: 'Prête',
  [BatchPieceStatus.ToComplete]: 'À compléter',
};

export const BATCH_PIECE_STATUS_TONES: Record<BatchPieceStatus, BadgeTone> = {
  [BatchPieceStatus.Preparing]: BadgeTone.Plain,
  [BatchPieceStatus.Waiting]: BadgeTone.Plain,
  [BatchPieceStatus.Recognizing]: BadgeTone.Plain,
  [BatchPieceStatus.Recognized]: BadgeTone.Mint,
  [BatchPieceStatus.Ready]: BadgeTone.Mint,
  [BatchPieceStatus.ToComplete]: BadgeTone.Accent,
};

export enum RecognitionStop {
  QuotaExceeded = 'quotaExceeded',
  SignedOut = 'signedOut',
  Failed = 'failed',
}

export const RECOGNITION_STOP_MESSAGES: Record<RecognitionStop, string> = {
  [RecognitionStop.QuotaExceeded]:
    'Limite du jour atteinte pour la reconnaissance. Remplis les pièces restantes à la main ou réessaie demain.',
  [RecognitionStop.SignedOut]:
    'Ta session a expiré. Remplis les pièces restantes à la main ou reconnecte-toi.',
  [RecognitionStop.Failed]:
    'La reconnaissance ne répond pas. Remplis les pièces restantes à la main.',
};

export enum BatchPickNotice {
  TooManyPhotos = 'tooManyPhotos',
  UnreadablePhoto = 'unreadablePhoto',
}

export const BATCH_PICK_NOTICE_MESSAGES: Record<BatchPickNotice, string> = {
  [BatchPickNotice.TooManyPhotos]: `${MAX_BATCH_PHOTOS} photos au plus à la fois : seules les premières ont été gardées.`,
  [BatchPickNotice.UnreadablePhoto]: 'Une photo n’a pas pu être lue. Elle a été retirée.',
};

export const INCOMPLETE_BATCH_MESSAGE =
  'Complète les pièces marquées « À compléter » avant de les ajouter.';

const NO_COLOR_OPTION: SelectOption = { value: '', label: 'Aucune' };

export const BATCH_COLOR_OPTIONS: readonly SelectOption[] = [
  NO_COLOR_OPTION,
  ...PIECE_COLORS.map((color) => ({ value: color, label: PIECE_COLOR_LABELS[color] })),
];
