import type { WardrobeView } from '../types/wardrobeView';
import { OwnershipStatus } from '../../../entities/piece/constants/wardrobe';

export enum WardrobeSortOrder {
  Recent = 'recentes',
  NameAscending = 'nom',
  PriceAscending = 'prix-croissant',
  PriceDescending = 'prix-decroissant',
  LeastRecentlyWorn = 'oubliees',
}

export const WARDROBE_SORT_ORDER_LABELS: Record<WardrobeSortOrder, string> = {
  [WardrobeSortOrder.Recent]: 'Ajout récent',
  [WardrobeSortOrder.NameAscending]: 'Nom (A → Z)',
  [WardrobeSortOrder.PriceAscending]: 'Prix croissant',
  [WardrobeSortOrder.PriceDescending]: 'Prix décroissant',
  [WardrobeSortOrder.LeastRecentlyWorn]: "Oubliées d'abord",
};

export const WARDROBE_SORT_ORDERS = Object.values(WardrobeSortOrder);

export enum WardrobeGrouping {
  PieceType = 'type',
  None = 'aucun',
}

export const WARDROBE_GROUPING_LABELS: Record<WardrobeGrouping, string> = {
  [WardrobeGrouping.PieceType]: 'Par type',
  [WardrobeGrouping.None]: 'Sans regroupement',
};

export const WARDROBE_GROUPINGS = Object.values(WardrobeGrouping);

export const GROUPINGS_BY_STATUS: Record<OwnershipStatus, readonly WardrobeGrouping[]> = {
  [OwnershipStatus.Owned]: WARDROBE_GROUPINGS,
  [OwnershipStatus.Wanted]: [WardrobeGrouping.PieceType, WardrobeGrouping.None],
};

export const UNGROUPED_ID = 'toutes';

export const NO_FILTERS: Pick<
  WardrobeView,
  'search' | 'pieceTypes' | 'colors' | 'season' | 'tag' | 'onlyFavorites' | 'onlyAvailable'
> = {
  search: '',
  pieceTypes: [],
  colors: [],
  season: null,
  tag: null,
  onlyFavorites: false,
  onlyAvailable: false,
};

export const INITIAL_WARDROBE_VIEW: WardrobeView = {
  status: OwnershipStatus.Owned,
  ...NO_FILTERS,
  sortOrder: WardrobeSortOrder.Recent,
  grouping: WardrobeGrouping.PieceType,
};
