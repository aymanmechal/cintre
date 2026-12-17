import { useState } from 'react';
import { cutoutPhoto } from '../../../shared/photos/utils/cutoutPhoto';
import { createPhotoId, loadPhoto, savePhoto } from '../../../shared/photos/utils/photoStore';
import { readPhotoFromUrl } from '../../../shared/photos/utils/readPhotoFromUrl';
import { readAiRefusal } from '../../../shared/supabase/aiFunctions';
import { recognizePhoto } from '../api/recognizeApi';
import {
  BUSY_PHOTO_TOOL_STATUSES,
  PhotoToolStatus,
  RECOGNITION_REFUSAL_STATUSES,
} from '../constants/photoTools';
import type { PhotoRecognition } from '../types/photoRecognition';
import { parsePhotoRecognition } from '../utils/photoRecognition';

interface PhotoToolsOptions {
  photoId: string | null;
  imageUrl: string;
  onPhotoChange: (photoId: string) => void;
  onRecognized: (recognition: PhotoRecognition) => void;
}

export interface PhotoToolsState {
  status: PhotoToolStatus;
  isBusy: boolean;
  cutout: () => void;
  recognize: () => void;
}

async function readPhoto(photoId: string | null, imageUrl: string): Promise<string> {
  if (photoId === null) return readPhotoFromUrl(imageUrl);
  const photo = await loadPhoto(photoId);
  if (photo === undefined) throw new Error('Photo introuvable');
  return photo;
}

export function usePhotoTools({
  photoId,
  imageUrl,
  onPhotoChange,
  onRecognized,
}: PhotoToolsOptions): PhotoToolsState {
  const [status, setStatus] = useState(PhotoToolStatus.Idle);

  async function runCutout() {
    const cutoutId = createPhotoId();
    await savePhoto(cutoutId, await cutoutPhoto(await readPhoto(photoId, imageUrl)));
    onPhotoChange(cutoutId);
    setStatus(PhotoToolStatus.Idle);
  }

  async function runRecognition() {
    const recognition = parsePhotoRecognition(
      await recognizePhoto(await readPhoto(photoId, imageUrl)),
    );
    if (!recognition) throw new Error('Rien reconnu');
    onRecognized(recognition);
    setStatus(PhotoToolStatus.Recognized);
  }

  function run(
    task: () => Promise<void>,
    busy: PhotoToolStatus,
    toFailedStatus: (error: unknown) => PhotoToolStatus,
  ) {
    setStatus(busy);
    void task().catch((error: unknown) => setStatus(toFailedStatus(error)));
  }

  function toRecognitionFailure(error: unknown): PhotoToolStatus {
    const refusal = readAiRefusal(error);
    return refusal ? RECOGNITION_REFUSAL_STATUSES[refusal] : PhotoToolStatus.RecognitionFailed;
  }

  return {
    status,
    isBusy: BUSY_PHOTO_TOOL_STATUSES.includes(status),
    cutout: () => run(runCutout, PhotoToolStatus.CuttingOut, () => PhotoToolStatus.CutoutFailed),
    recognize: () => run(runRecognition, PhotoToolStatus.Recognizing, toRecognitionFailure),
  };
}
