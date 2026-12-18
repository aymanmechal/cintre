import { useState } from 'react';
import type { Availability, OwnershipStatus } from '../../../entities/piece/constants/wardrobe';
import type { PieceSubtype } from '../../../entities/piece/constants/subtypes';
import { useWardrobe } from '../../../entities/piece/context/useWardrobe';
import type { WardrobeItem } from '../../../entities/piece/types/wardrobe';
import {
  areAllFavorites,
  listSharedSubtypes,
  selectItemsByIds,
  toggleId,
  withAvailability,
  withFavorite,
  withStatus,
  withSubtype,
  withTags,
} from '../utils/bulkEdit';

export interface WardrobeSelection {
  isSelecting: boolean;
  selectedCount: number;
  allAreFavorites: boolean;
  sharedSubtypes: readonly PieceSubtype[];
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
}

export function useWardrobeSelection(visibleItems: readonly WardrobeItem[]): WardrobeSelection {
  const { updateItem } = useWardrobe();
  const [isSelecting, setIsSelecting] = useState(false);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const selectedItems = selectItemsByIds(visibleItems, selectedIds);
  const allAreFavorites = areAllFavorites(selectedItems);

  function updateSelectedItems(change: (item: WardrobeItem) => WardrobeItem) {
    selectedItems.forEach((item) => updateItem(change(item)));
  }

  return {
    isSelecting,
    selectedCount: selectedItems.length,
    allAreFavorites,
    sharedSubtypes: listSharedSubtypes(selectedItems),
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
  };
}
