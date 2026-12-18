import { AiRefusal, readAiRefusal } from '../../../shared/supabase/aiFunctions';
import { RecognitionStop } from '../constants/batchImport';
import type { PhotoRecognition } from '../types/photoRecognition';
import { parsePhotoRecognition } from './photoRecognition';

export interface RecognitionQueueHandlers<Item> {
  recognize: (item: Item) => Promise<unknown>;
  shouldSkip: (item: Item) => boolean;
  onStart: (item: Item) => void;
  onDone: (item: Item, recognition: PhotoRecognition | null) => void;
}

const STOP_BY_REFUSAL: Record<AiRefusal, RecognitionStop> = {
  [AiRefusal.QuotaExceeded]: RecognitionStop.QuotaExceeded,
  [AiRefusal.SignedOut]: RecognitionStop.SignedOut,
};

function toRecognitionStop(error: unknown): RecognitionStop {
  const refusal = readAiRefusal(error);
  return refusal ? STOP_BY_REFUSAL[refusal] : RecognitionStop.Failed;
}

/** Reconnaît les photos une par une. La première erreur arrête la file et dit pourquoi. */
export async function recognizeInTurn<Item>(
  items: readonly Item[],
  handlers: RecognitionQueueHandlers<Item>,
): Promise<RecognitionStop | null> {
  for (const item of items) {
    if (handlers.shouldSkip(item)) continue;
    handlers.onStart(item);
    try {
      handlers.onDone(item, parsePhotoRecognition(await handlers.recognize(item)));
    } catch (error) {
      handlers.onDone(item, null);
      return toRecognitionStop(error);
    }
  }
  return null;
}
