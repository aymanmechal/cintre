import type { Outfit } from '../../../entities/outfit/types/outfit';
import type { WardrobeItem } from '../../../entities/piece/types/wardrobe';
import type { PieceColor } from '../../../entities/piece/constants/colors';

export interface WornPiece {
  item: WardrobeItem;
  wearCount: number;
}

export interface WornOutfit {
  outfit: Outfit;
  wearCount: number;
}

export interface Wrapped {
  wornDayCount: number;
  topPair: WornPiece | null;
  topClothing: WornPiece | null;
  topOutfit: WornOutfit | null;
  topColor: PieceColor | null;
  forgottenCount: number;
  purchaseCount: number;
  spent: number;
}
