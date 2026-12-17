import { invokeAiFunction } from '../../../shared/supabase/aiFunctions';
import { STYLIST_FUNCTION_NAME } from '../constants/stylist';
import type { StylistPiece } from '../types/stylist';

export function askStylist(wish: string, pieces: readonly StylistPiece[]): Promise<unknown> {
  return invokeAiFunction(STYLIST_FUNCTION_NAME, { wish, pieces });
}
