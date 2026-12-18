import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { createPhotoId, loadPhoto } from '../../../shared/photos/utils/photoStore';
import { storePhotoFile } from '../../../shared/photos/utils/storePhotoFile';
import { ROUTES } from '../../../shared/routes';
import { useAuth } from '../../auth/context/useAuth';
import { recognizePhoto } from '../api/recognizeApi';
import {
  BatchPickNotice,
  BatchPieceStep,
  BUSY_BATCH_PIECE_STEPS,
  MAX_BATCH_PHOTOS,
  type RecognitionStop,
} from '../constants/batchImport';
import { INITIAL_PIECE_FORM_VALUES } from '../constants/pieceForm';
import type { BatchPiece } from '../types/batchImport';
import type { PieceFormValues } from '../types/pieceForm';
import { isBatchPieceComplete } from '../utils/batchImport';
import { toRecognizedValues } from '../utils/photoRecognition';
import { changePieceFormValues } from '../utils/pieceFormChange';
import { recognizeInTurn } from '../utils/recognitionQueue';
import { useAddPiece } from './useAddPiece';

interface PreparedPhoto {
  key: string;
  photoId: string;
}

export type ChangeBatchPieceField = <Field extends keyof PieceFormValues>(
  key: string,
  field: Field,
  value: PieceFormValues[Field],
) => void;

export interface BatchImportState {
  pieces: BatchPiece[];
  isSignedIn: boolean;
  isBusy: boolean;
  canPickMore: boolean;
  hasTriedToSubmit: boolean;
  pickNotice: BatchPickNotice | null;
  recognitionStop: RecognitionStop | null;
  pickPhotos: (files: File[]) => void;
  changeField: ChangeBatchPieceField;
  removePiece: (key: string) => void;
  addPieces: () => void;
}

async function readStoredPhoto(photoId: string): Promise<string> {
  const photo = await loadPhoto(photoId);
  if (photo === undefined) throw new Error('Photo introuvable');
  return photo;
}

export function useBatchImport(): BatchImportState {
  const isSignedIn = useAuth().user !== null;
  const savePiece = useAddPiece();
  const navigate = useNavigate();
  const [pieces, setPieces] = useState<BatchPiece[]>([]);
  const [pickNotice, setPickNotice] = useState<BatchPickNotice | null>(null);
  const [recognitionStop, setRecognitionStop] = useState<RecognitionStop | null>(null);
  const [hasTriedToSubmit, setHasTriedToSubmit] = useState(false);
  const removedKeys = useRef(new Set<string>());
  const isLeaving = useRef(false);
  const shouldRecognize = isSignedIn && recognitionStop === null;

  useEffect(() => {
    isLeaving.current = false;
    return () => {
      isLeaving.current = true;
    };
  }, []);

  const updatePiece = useCallback((key: string, change: (piece: BatchPiece) => BatchPiece) => {
    setPieces((current) => current.map((piece) => (piece.key === key ? change(piece) : piece)));
  }, []);

  const changeField: ChangeBatchPieceField = useCallback(
    (key, field, value) =>
      updatePiece(key, (piece) => ({
        ...piece,
        values: changePieceFormValues(piece.values, field, value),
      })),
    [updatePiece],
  );

  const removePiece = useCallback((key: string) => {
    removedKeys.current.add(key);
    setPieces((current) => current.filter((piece) => piece.key !== key));
  }, []);

  function setStep(key: string, step: BatchPieceStep) {
    updatePiece(key, (piece) => ({ ...piece, step }));
  }

  async function preparePhotos(keys: string[], files: File[]): Promise<PreparedPhoto[]> {
    const prepared: PreparedPhoto[] = [];
    const nextStep = shouldRecognize ? BatchPieceStep.Waiting : BatchPieceStep.Idle;
    for (const [index, key] of keys.entries()) {
      try {
        const photoId = await storePhotoFile(files[index]);
        prepared.push({ key, photoId });
        updatePiece(key, (piece) => ({
          ...piece,
          step: nextStep,
          values: { ...piece.values, photoId },
        }));
      } catch {
        setPieces((current) => current.filter((piece) => piece.key !== key));
        setPickNotice(BatchPickNotice.UnreadablePhoto);
      }
    }
    return prepared;
  }

  async function recognizePhotos(photos: PreparedPhoto[]) {
    const stop = await recognizeInTurn(photos, {
      recognize: async ({ photoId }) => recognizePhoto(await readStoredPhoto(photoId)),
      shouldSkip: ({ key }) => isLeaving.current || removedKeys.current.has(key),
      onStart: ({ key }) => setStep(key, BatchPieceStep.Recognizing),
      onDone: ({ key }, recognition) =>
        updatePiece(key, (piece) =>
          recognition
            ? {
                ...piece,
                step: BatchPieceStep.Recognized,
                values: { ...piece.values, ...toRecognizedValues(piece.values, recognition) },
              }
            : { ...piece, step: BatchPieceStep.Idle },
        ),
    });
    if (stop === null) return;
    setRecognitionStop(stop);
    setPieces((current) =>
      current.map((piece) =>
        piece.step === BatchPieceStep.Waiting ? { ...piece, step: BatchPieceStep.Idle } : piece,
      ),
    );
  }

  async function importPhotos(files: File[]) {
    const kept = files.slice(0, MAX_BATCH_PHOTOS - pieces.length);
    setPickNotice(kept.length < files.length ? BatchPickNotice.TooManyPhotos : null);
    const keys = kept.map(() => createPhotoId());
    setPieces((current) => [
      ...current,
      ...keys.map((key) => ({
        key,
        values: INITIAL_PIECE_FORM_VALUES,
        step: BatchPieceStep.Preparing,
      })),
    ]);
    const prepared = await preparePhotos(keys, kept);
    if (shouldRecognize) await recognizePhotos(prepared);
  }

  async function saveAll() {
    for (const piece of pieces) await savePiece(piece.values);
    void navigate(ROUTES.wardrobe);
  }

  return {
    pieces,
    isSignedIn,
    isBusy: pieces.some((piece) => BUSY_BATCH_PIECE_STEPS.includes(piece.step)),
    canPickMore: pieces.length < MAX_BATCH_PHOTOS,
    hasTriedToSubmit,
    pickNotice,
    recognitionStop,
    pickPhotos: (files) => void importPhotos(files),
    changeField,
    removePiece,
    addPieces: () => {
      setHasTriedToSubmit(true);
      if (pieces.every(isBatchPieceComplete)) void saveAll();
    },
  };
}
