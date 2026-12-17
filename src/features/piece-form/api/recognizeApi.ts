import { invokeAiFunction } from '../../../shared/supabase/aiFunctions';
import { RECOGNIZE_FUNCTION_NAME } from '../constants/photoTools';

export function recognizePhoto(photoDataUrl: string): Promise<unknown> {
  return invokeAiFunction(RECOGNIZE_FUNCTION_NAME, { image: photoDataUrl });
}
