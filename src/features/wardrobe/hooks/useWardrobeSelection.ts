import { useState } from 'react';
import type { Availability, OwnershipStatus } from '../../../entities/piece/constants/wardrobe';
import type { PieceSubtype } from '../../../entities/piece/constants/subtypes';
import { useWardrobe } from '../../../entities/piece/context/useWardrobe';
import type { WardrobeItem } from '../../../entities/piece/types/wardrobe';
import {
  areAllFavorites,
  listGuessableItems,
  listSharedSubtypes,
  selectItemsByIds,
  toggleId,
  withAvailability,
  withFavorite,
  withGuessedSubtype,
  withStatus,
  withSubtype,
  withTags,
} from '../utils/bulkEdit';

export interface WardrobeSelection {
  isSelecting: boolean;
  selectedCount: number;
  allAreFavorites: boolean;
  sharedSubtypes: readonly PieceSubtype[];
  guessableCount: number;
  isSelected: (pieceId: number) => boolean;
  toggleSelecting: () => void;
  toggleItem: (pieceId: number) => void;
  selectAll: () => void;
  clearSelection: () => void;
  applyAvailability: (availability: Availability) => void;
  applyStatus: (status: OwnershipStatus) => void;
  applyFavorite: () => void;
  applyTags: (tagsText: string) => void;
  applySubtype: (subtype: PieceSubtype | null) => void;
  applyGuessedSubtypes: () => void;
}

export function useWardrobeSelection(visibleItems: readonly WardrobeItem[]): WardrobeSelection {
  const { updateItem } = useWardrobe();
  const [isSelecting, setIsSelecting] = useState(false);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const selectedItems = selectItemsByIds(visibleItems, selectedIds);
  const allAreFavorites = areAllFavorites(selectedItems);
  const guessableItems = listGuessableItems(selectedItems);

  function updateSelectedItems(change: (item: WardrobeItem) => WardrobeItem) {
    selectedItems.forEach((item) => updateItem(change(item)));
  }

  return {
    isSelecting,
    selectedCount: selectedItems.length,
    allAreFavorites,
    sharedSubtypes: listSharedSubtypes(selectedItems),
    guessableCount: guessableItems.length,
    isSelected: (pieceId) => selectedIds.includes(pieceId),
    toggleSelecting: () => {
      setIsSelecting((current) => !current);
      setSelectedIds([]);
    },
    toggleItem: (pieceId) => setSelectedIds(toggleId(selectedIds, pieceId)),
    selectAll: () => setSelectedIds(visibleItems.map((item) => item.piece.id)),
    clearSelection: () => setSelectedIds([]),
    applyAvailability: (availability) =>
      updateSelectedItems((item) => withAvailability(item, availability)),
    applyStatus: (status) => updateSelectedItems((item) => withStatus(item, status)),
    applyFavorite: () => updateSelectedItems((item) => withFavorite(item, !allAreFavorites)),
    applyTags: (tagsText) => updateSelectedItems((item) => withTags(item, tagsText)),
    applySubtype: (subtype) => updateSelectedItems((item) => withSubtype(item, subtype)),
    applyGuessedSubtypes: () =>
      guessableItems.forEach((item) => updateItem(withGuessedSubtype(item))),
  };
}
