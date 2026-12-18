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

export const NO_FILTERS: Pick<
  WardrobeView,
  | 'search'
  | 'pieceTypes'
  | 'subtypes'
  | 'colors'
  | 'season'
  | 'tag'
  | 'onlyFavorites'
  | 'onlyAvailable'
> = {
  search: '',
  pieceTypes: [],
  subtypes: [],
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
};
