import { ALL_PIECE_TYPES, type PieceType } from '../../../entities/piece/constants/categories';
import type { PieceColor } from '../../../entities/piece/constants/colors';
import {
  PIECE_SUBTYPES_BY_TYPE,
  type PieceSubtype,
} from '../../../entities/piece/constants/subtypes';
import { Availability } from '../../../entities/piece/constants/wardrobe';
import {
  INITIAL_WARDROBE_VIEW,
  WARDROBE_SORT_ORDERS,
  WardrobeSortOrder,
} from '../constants/wardrobeView';
import type { WardrobeItem } from '../../../entities/piece/types/wardrobe';
import type { WardrobeView } from '../types/wardrobeView';
import { toPieceTypeFilter } from '../../../entities/piece/utils/categories';
import { listPieceColors, matchesSearch } from '../../../entities/piece/utils/pieceSearch';
import { selectItemsByStatus } from '../../../entities/piece/utils/wardrobe';
import { compareByLeastRecentlyWorn } from '../../../entities/piece/utils/wornDates';

function compareByName(first: WardrobeItem, second: WardrobeItem): number {
  return first.piece.title.localeCompare(second.piece.title, 'fr');
}

function compareByPriceAscending(first: WardrobeItem, second: WardrobeItem): number {
  return first.piece.price - second.piece.price;
}

function compareByPriceDescending(first: WardrobeItem, second: WardrobeItem): number {
  return second.piece.price - first.piece.price;
}

function sortWardrobeItems(
  items: readonly WardrobeItem[],
  sortOrder: WardrobeSortOrder,
): WardrobeItem[] {
  switch (sortOrder) {
    case WardrobeSortOrder.Recent:
      return items.toReversed();
    case WardrobeSortOrder.NameAscending:
      return items.toSorted(compareByName);
    case WardrobeSortOrder.PriceAscending:
      return items.toSorted(compareByPriceAscending);
    case WardrobeSortOrder.PriceDescending:
      return items.toSorted(compareByPriceDescending);
    case WardrobeSortOrder.LeastRecentlyWorn:
      return items.toSorted(compareByLeastRecentlyWorn);
  }
}

function matchesPieceTypes(item: WardrobeItem, pieceTypes: readonly PieceType[]): boolean {
  return pieceTypes.length === 0 || pieceTypes.includes(item.piece.pieceType);
}

function matchesSubtypes(item: WardrobeItem, subtypes: readonly PieceSubtype[]): boolean {
  return (
    subtypes.length === 0 || (item.piece.subtype !== null && subtypes.includes(item.piece.subtype))
  );
}

function matchesColors(item: WardrobeItem, colors: readonly PieceColor[]): boolean {
  return colors.length === 0 || listPieceColors(item).some((color) => colors.includes(color));
}

function matchesView(item: WardrobeItem, view: WardrobeView): boolean {
  const { piece } = item;
  return (
    matchesPieceTypes(item, view.pieceTypes) &&
    matchesSubtypes(item, view.subtypes) &&
    matchesColors(item, view.colors) &&
    matchesSearch(item, view.search) &&
    (view.season === null || piece.season === view.season) &&
    (view.tag === null || piece.tags.includes(view.tag)) &&
    (!view.onlyFavorites || piece.isFavorite) &&
    (!view.onlyAvailable || item.availability === Availability.Available)
  );
}

export function hasActiveFilters(view: WardrobeView): boolean {
  return (
    view.search.trim() !== '' ||
    view.pieceTypes.length > 0 ||
    view.subtypes.length > 0 ||
    view.colors.length > 0 ||
    view.season !== null ||
    view.tag !== null ||
    view.onlyFavorites ||
    view.onlyAvailable
  );
}

export function toggleValue<Value>(values: readonly Value[], value: Value): Value[] {
  return values.includes(value)
    ? values.filter((current) => current !== value)
    : [...values, value];
}

export function listSubtypeFilters(view: WardrobeView): readonly PieceSubtype[] {
  return view.pieceTypes.length === 1 ? PIECE_SUBTYPES_BY_TYPE[view.pieceTypes[0]] : [];
}

export function countActiveFilters(view: WardrobeView): number {
  const activeFilters = [
    view.colors.length > 0,
    view.season !== null,
    view.tag !== null,
    view.onlyFavorites,
    view.onlyAvailable,
  ];
  return activeFilters.filter(Boolean).length;
}

export function selectWardrobeItems(
  items: readonly WardrobeItem[],
  view: WardrobeView,
): WardrobeItem[] {
  const itemsOfStatus = selectItemsByStatus(items, view.status);
  const matchingItems = itemsOfStatus.filter((item) => matchesView(item, view));
  return sortWardrobeItems(matchingItems, view.sortOrder);
}

export function toWardrobeSortOrder(value: string): WardrobeSortOrder {
  return WARDROBE_SORT_ORDERS.find((sortOrder) => sortOrder === value) ?? WardrobeSortOrder.Recent;
}

export function initialWardrobeView(typeParam: string | null): WardrobeView {
  const pieceType = toPieceTypeFilter(typeParam ?? '');
  return pieceType === ALL_PIECE_TYPES
    ? INITIAL_WARDROBE_VIEW
    : { ...INITIAL_WARDROBE_VIEW, pieceTypes: [pieceType] };
}
