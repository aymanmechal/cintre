import type { Occasion } from '../../../entities/outfit/constants/occasions';
import type { RiskLevel } from '../constants/profile';
import type { PieceColor } from '../../../entities/piece/constants/colors';
import type { WardrobeItem } from '../../../entities/piece/types/wardrobe';

export interface ColorShare {
  color: PieceColor;
  share: number;
}

export interface StyleProfile {
  topColors: ColorShare[];
  risk: RiskLevel;
  favoritePieces: WardrobeItem[];
  favoriteOccasion: Occasion | null;
}
