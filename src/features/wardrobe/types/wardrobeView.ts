import type { OwnershipStatus } from '../../../entities/piece/constants/wardrobe';
import type { WardrobeGrouping, WardrobeSortOrder } from '../constants/wardrobeView';
import type { PieceType } from '../../../entities/piece/constants/categories';
import type { PieceColor } from '../../../entities/piece/constants/colors';
import type { Season } from '../../../entities/piece/constants/seasons';
import type { WardrobeItem } from '../../../entities/piece/types/wardrobe';

export interface WardrobeView {
  status: OwnershipStatus;
  search: string;
  pieceTypes: readonly PieceType[];
  colors: readonly PieceColor[];
  season: Season | null;
  tag: string | null;
  onlyFavorites: boolean;
  onlyAvailable: boolean;
  sortOrder: WardrobeSortOrder;
  grouping: WardrobeGrouping;
}

export interface WardrobeGroup {
  id: string;
  title: string | null;
  items: WardrobeItem[];
}
