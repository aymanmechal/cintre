import type { OwnershipStatus } from '../../../entities/piece/constants/wardrobe';
import type { WardrobeSortOrder } from '../constants/wardrobeView';
import type { PieceType } from '../../../entities/piece/constants/categories';
import type { PieceColor } from '../../../entities/piece/constants/colors';
import type { Season } from '../../../entities/piece/constants/seasons';
import type { PieceSubtype } from '../../../entities/piece/constants/subtypes';

export interface WardrobeView {
  status: OwnershipStatus;
  search: string;
  pieceTypes: readonly PieceType[];
  subtypes: readonly PieceSubtype[];
  colors: readonly PieceColor[];
  season: Season | null;
  tag: string | null;
  onlyFavorites: boolean;
  onlyAvailable: boolean;
  sortOrder: WardrobeSortOrder;
}
