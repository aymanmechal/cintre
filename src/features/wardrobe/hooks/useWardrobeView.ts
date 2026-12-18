import { useState } from 'react';
import { useSearchParams } from 'react-router';
import type { OwnershipStatus } from '../../../entities/piece/constants/wardrobe';
import { NO_FILTERS, type WardrobeSortOrder } from '../constants/wardrobeView';
import type { PieceType } from '../../../entities/piece/constants/categories';
import type { PieceColor } from '../../../entities/piece/constants/colors';
import type { Season } from '../../../entities/piece/constants/seasons';
import type { PieceSubtype } from '../../../entities/piece/constants/subtypes';
import { useWardrobe } from '../../../entities/piece/context/useWardrobe';
import type { WardrobeItem } from '../../../entities/piece/types/wardrobe';
import type { WardrobeView } from '../types/wardrobeView';
import { collectTags, countItemsByStatus } from '../../../entities/piece/utils/wardrobe';
import { initialWardrobeView, selectWardrobeItems, toggleValue } from '../utils/wardrobeView';

export interface WardrobeViewState {
  view: WardrobeView;
  visibleItems: WardrobeItem[];
  tags: string[];
  countOfStatus: (status: OwnershipStatus) => number;
  changeStatus: (status: OwnershipStatus) => void;
  changeSearch: (search: string) => void;
  togglePieceType: (pieceType: PieceType) => void;
  clearPieceTypes: () => void;
  toggleSubtype: (subtype: PieceSubtype) => void;
  clearSubtypes: () => void;
  toggleColor: (color: PieceColor) => void;
  clearColors: () => void;
  changeSeason: (season: Season | null) => void;
  changeTag: (tag: string | null) => void;
  toggleOnlyFavorites: () => void;
  toggleOnlyAvailable: () => void;
  resetFilters: () => void;
  changeSortOrder: (sortOrder: WardrobeSortOrder) => void;
}

export function useWardrobeView(): WardrobeViewState {
  const { items } = useWardrobe();
  const [searchParams] = useSearchParams();
  const [view, setView] = useState(() => initialWardrobeView(searchParams.get('type')));

  function updateView(changes: Partial<WardrobeView>) {
    setView((currentView) => ({ ...currentView, ...changes }));
  }

  return {
    view,
    visibleItems: selectWardrobeItems(items, view),
    tags: collectTags(items),
    countOfStatus: (status) => countItemsByStatus(items, status),
    changeStatus: (status) => updateView({ status }),
    changeSearch: (search) => updateView({ search }),
    togglePieceType: (pieceType) =>
      setView((currentView) => ({
        ...currentView,
        pieceTypes: toggleValue(currentView.pieceTypes, pieceType),
        subtypes: [],
      })),
    clearPieceTypes: () => updateView({ pieceTypes: [], subtypes: [] }),
    toggleSubtype: (subtype) =>
      setView((currentView) => ({
        ...currentView,
        subtypes: toggleValue(currentView.subtypes, subtype),
      })),
    clearSubtypes: () => updateView({ subtypes: [] }),
    toggleColor: (color) =>
      setView((currentView) => ({
        ...currentView,
        colors: toggleValue(currentView.colors, color),
      })),
    clearColors: () => updateView({ colors: [] }),
    changeSeason: (season) => updateView({ season }),
    changeTag: (tag) => updateView({ tag }),
    toggleOnlyFavorites: () =>
      setView((currentView) => ({ ...currentView, onlyFavorites: !currentView.onlyFavorites })),
    toggleOnlyAvailable: () =>
      setView((currentView) => ({ ...currentView, onlyAvailable: !currentView.onlyAvailable })),
    resetFilters: () => updateView(NO_FILTERS),
    changeSortOrder: (sortOrder) => updateView({ sortOrder }),
  };
}
