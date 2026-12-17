import { useState } from 'react';
import { deletePhoto } from '../../../shared/photos/utils/photoStore';
import { useToday } from '../../../shared/hooks/useToday';
import { useOutfits } from '../../../entities/outfit/context/useOutfits';
import type { TrashedOutfit } from '../../../entities/outfit/types/outfit';
import { useWardrobe } from '../../../entities/piece/context/useWardrobe';
import type { TrashedItem } from '../../../entities/piece/types/wardrobe';
import { collectPhotoIds } from '../../../entities/piece/utils/trash';

export interface TrashState {
  trash: TrashedItem[];
  outfitTrash: TrashedOutfit[];
  today: Date;
  isEmptyDialogOpen: boolean;
  restorePiece: (pieceId: number) => void;
  restoreOutfit: (outfitId: string) => void;
  openEmptyDialog: () => void;
  closeEmptyDialog: () => void;
  confirmEmptyTrash: () => void;
}

export function useTrash(): TrashState {
  const { trash, restorePiece, emptyTrash } = useWardrobe();
  const { trash: outfitTrash, restoreOutfit, emptyOutfitTrash } = useOutfits();
  const today = useToday();
  const [isEmptyDialogOpen, setIsEmptyDialogOpen] = useState(false);

  function confirmEmptyTrash() {
    for (const photoId of collectPhotoIds(trash)) void deletePhoto(photoId);
    emptyTrash();
    emptyOutfitTrash();
    setIsEmptyDialogOpen(false);
  }

  return {
    trash,
    outfitTrash,
    today,
    isEmptyDialogOpen,
    restorePiece,
    restoreOutfit,
    openEmptyDialog: () => setIsEmptyDialogOpen(true),
    closeEmptyDialog: () => setIsEmptyDialogOpen(false),
    confirmEmptyTrash,
  };
}
